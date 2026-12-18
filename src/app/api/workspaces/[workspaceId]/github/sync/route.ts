import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOAuthConfig } from "@/lib/oauth-config";
import { db } from "@/lib/db";
import { pushFileToGitHub, pullBoardsFromGitHub } from "@/lib/github";
import { parseBoardFile } from "@/lib/board-importer";

export async function POST(
  req: Request,
  context: { params: Promise<{ workspaceId: string }> }
) {
  const params = await context.params;
  const user = await getCurrentUser();
  if (!user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const member = await db.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId: user.id,
        workspaceId: params.workspaceId,
      },
    },
    include: {
      workspace: true,
    },
  });

  if (!member || member.role === "VIEWER") {
    return NextResponse.json({ error: "Forbidden: insufficient permissions" }, { status: 403 });
  }

  const oauth = await getOAuthConfig();
  if (!oauth.github.enabled) {
    return NextResponse.json(
      { error: "GitHub OAuth is disabled in Admin Settings." },
      { status: 403 }
    );
  }

  const { workspace } = member;

  if (!workspace.githubRepo || !workspace.githubToken) {
    return NextResponse.json(
      { error: "Workspace is not connected to a GitHub repository." },
      { status: 400 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const action = body.action || "push_all"; // "push_all" or "pull_all"

  try {
    // -------------------------------------------------------------------------
    // ACTION: PUSH ALL BOARDS TO GITHUB
    // -------------------------------------------------------------------------
    if (action === "push_all") {
      const boards = await db.board.findMany({
        where: { workspaceId: workspace.id },
      });

      if (boards.length === 0) {
        return NextResponse.json({ success: true, message: "No boards to push.", pushedCount: 0 });
      }

      const results = [];
      const dirPath = workspace.githubPath || "diagrams";

      for (const board of boards) {
        const boardSlug = board.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");
        const filePath = `${dirPath}/${boardSlug || board.id}.excalidraw`;

        const boardPayload = JSON.stringify(
          {
            type: "excalidraw",
            version: 2,
            source: "excalispace",
            title: board.title,
            elements: board.elements,
            appState: board.appState,
            files: board.files,
          },
          null,
          2
        );

        const pushResult = await pushFileToGitHub({
          repo: workspace.githubRepo,
          token: workspace.githubToken,
          branch: workspace.githubBranch || "main",
          filePath,
          content: boardPayload,
          commitMessage: `chore(diagrams): update ${board.title} from ExcaliSpace`,
          currentSha: board.githubFileSha,
        });

        // Update board with latest commit SHA
        await db.board.update({
          where: { id: board.id },
          data: {
            githubFileSha: pushResult.blobSha,
            githubLastSync: new Date(),
          },
        });

        results.push({
          boardId: board.id,
          title: board.title,
          filePath,
          commitSha: pushResult.commitSha,
        });
      }

      await db.workspace.update({
        where: { id: workspace.id },
        data: { githubLastSync: new Date() },
      });

      return NextResponse.json({
        success: true,
        message: `Successfully pushed ${results.length} boards to GitHub repo ${workspace.githubRepo}!`,
        pushedCount: results.length,
        results,
      });
    }

    // -------------------------------------------------------------------------
    // ACTION: PULL BOARDS FROM GITHUB REPO
    // -------------------------------------------------------------------------
    if (action === "pull_all") {
      const files = await pullBoardsFromGitHub({
        repo: workspace.githubRepo,
        token: workspace.githubToken,
        branch: workspace.githubBranch || "main",
        dirPath: workspace.githubPath || "diagrams",
      });

      if (files.length === 0) {
        return NextResponse.json({
          success: true,
          message: `No .excalidraw or .json files found in folder "${workspace.githubPath}".`,
          importedCount: 0,
        });
      }

      const imported = [];
      for (const file of files) {
        try {
          const parsed = parseBoardFile(file.content, file.name);

          // Find if board with this title already exists in workspace
          const existing = await db.board.findFirst({
            where: {
              workspaceId: workspace.id,
              title: parsed.title,
            },
          });

          if (existing) {
            await db.board.update({
              where: { id: existing.id },
              data: {
                elements: parsed.elements as any,
                appState: parsed.appState as any,
                files: parsed.files as any,
                githubFileSha: file.sha,
                githubLastSync: new Date(),
              },
            });
            imported.push({ id: existing.id, title: parsed.title, action: "updated" });
          } else {
            const newBoard = await db.board.create({
              data: {
                title: parsed.title,
                workspaceId: workspace.id,
                creatorId: user.id,
                elements: parsed.elements as any,
                appState: parsed.appState as any,
                files: parsed.files as any,
                githubFileSha: file.sha,
                githubLastSync: new Date(),
              },
            });
            imported.push({ id: newBoard.id, title: parsed.title, action: "created" });
          }
        } catch (err: any) {
          console.error(`Error importing file ${file.name}:`, err);
        }
      }

      await db.workspace.update({
        where: { id: workspace.id },
        data: { githubLastSync: new Date() },
      });

      return NextResponse.json({
        success: true,
        message: `Successfully synchronized ${imported.length} boards from GitHub!`,
        importedCount: imported.length,
        boards: imported,
      });
    }

    return NextResponse.json({ error: "Invalid sync action" }, { status: 400 });
  } catch (error: any) {
    console.error("GitHub Sync error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to synchronize with GitHub" },
      { status: 500 }
    );
  }
}
