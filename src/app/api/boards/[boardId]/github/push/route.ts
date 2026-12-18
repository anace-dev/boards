import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOAuthConfig } from "@/lib/oauth-config";
import { db } from "@/lib/db";
import { pushFileToGitHub } from "@/lib/github";

export async function POST(
  req: Request,
  context: { params: Promise<{ boardId: string }> }
) {
  const params = await context.params;
  const user = await getCurrentUser();
  if (!user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const board = await db.board.findUnique({
    where: { id: params.boardId },
    include: {
      workspace: {
        include: {
          members: { where: { userId: user.id } },
        },
      },
    },
  });

  if (!board) {
    return NextResponse.json({ error: "Board not found" }, { status: 404 });
  }

  const member = board.workspace.members[0];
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

  const { workspace } = board;

  if (!workspace.githubRepo || !workspace.githubToken) {
    return NextResponse.json(
      { error: "Workspace is not connected to a GitHub repository. Configure it in Workspace settings." },
      { status: 400 }
    );
  }

  try {
    const dirPath = workspace.githubPath || "diagrams";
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

    const result = await pushFileToGitHub({
      repo: workspace.githubRepo,
      token: workspace.githubToken,
      branch: workspace.githubBranch || "main",
      filePath,
      content: boardPayload,
      commitMessage: `chore(diagrams): update ${board.title} from ExcaliSpace`,
      currentSha: board.githubFileSha,
    });

    await db.board.update({
      where: { id: board.id },
      data: {
        githubFileSha: result.blobSha,
        githubLastSync: new Date(),
      },
    });

    await db.workspace.update({
      where: { id: workspace.id },
      data: { githubLastSync: new Date() },
    });

    return NextResponse.json({
      success: true,
      message: `Board "${board.title}" pushed to GitHub repository ${workspace.githubRepo}!`,
      filePath,
      htmlUrl: result.htmlUrl,
      commitSha: result.commitSha,
      commitUrl: result.commitUrl,
    });
  } catch (error: any) {
    console.error("Single board GitHub push error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to commit board to GitHub" },
      { status: 500 }
    );
  }
}
