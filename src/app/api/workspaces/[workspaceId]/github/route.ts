import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOAuthConfig } from "@/lib/oauth-config";
import { db } from "@/lib/db";
import { validateGitHubRepo } from "@/lib/github";

async function getWorkspaceAndMember(workspaceId: string, userId: string) {
  return db.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId,
      },
    },
    include: {
      workspace: true,
    },
  });
}

// GET /api/workspaces/[workspaceId]/github
export async function GET(
  req: Request,
  context: { params: Promise<{ workspaceId: string }> }
) {
  const params = await context.params;
  const user = await getCurrentUser();
  if (!user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const member = await getWorkspaceAndMember(params.workspaceId, user.id);
  if (!member) {
    return NextResponse.json({ error: "Workspace not found or access denied" }, { status: 403 });
  }

  const { workspace } = member;

  const dbUser = await db.user.findUnique({
    where: { id: user.id },
    select: {
      githubAccessToken: true,
      githubUsername: true,
    },
  });

  const oauth = await getOAuthConfig();

  return NextResponse.json({
    connected: !!(workspace.githubRepo && workspace.githubToken),
    repo: workspace.githubRepo || "",
    branch: workspace.githubBranch || "main",
    path: workspace.githubPath || "diagrams",
    autoSync: !!workspace.githubAutoSync,
    lastSync: workspace.githubLastSync,
    tokenConfigured: !!workspace.githubToken,
    oauthConfigured: oauth.github.enabled,
    userGithubConnected: Boolean(dbUser?.githubAccessToken),
    userGithubUsername: dbUser?.githubUsername || null,
  });
}

// PATCH /api/workspaces/[workspaceId]/github
export async function PATCH(
  req: Request,
  context: { params: Promise<{ workspaceId: string }> }
) {
  const params = await context.params;
  const user = await getCurrentUser();
  if (!user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const member = await getWorkspaceAndMember(params.workspaceId, user.id);
  if (!member || (member.role !== "OWNER" && member.role !== "ADMIN")) {
    return NextResponse.json(
      { error: "Forbidden: Only workspace Owner or Admin can configure GitHub integration" },
      { status: 403 }
    );
  }

  const oauth = await getOAuthConfig();
  if (!oauth.github.enabled) {
    return NextResponse.json(
      { error: "GitHub OAuth is disabled. Enable GitHub OAuth in Admin Settings → OAuth & SSO first." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const { repo, branch = "main", path = "diagrams", autoSync = false } = body;

    if (!repo?.trim()) {
      return NextResponse.json({ error: "Repository name is required (e.g. owner/repo)" }, { status: 400 });
    }

    const dbUser = await db.user.findUnique({
      where: { id: user.id },
      select: { githubAccessToken: true },
    });

    const currentToken =
      dbUser?.githubAccessToken ||
      member.workspace.githubToken;

    if (!currentToken) {
      return NextResponse.json(
        { error: "Connect your GitHub account via OAuth before linking a repository." },
        { status: 400 }
      );
    }

    // Validate connection against GitHub API
    const validation = await validateGitHubRepo({
      repo: repo.trim(),
      token: currentToken,
      branch: branch.trim(),
    });

    // Save configuration
    const updated = await db.workspace.update({
      where: { id: params.workspaceId },
      data: {
        githubRepo: repo.trim(),
        githubToken: currentToken,
        githubBranch: branch.trim(),
        githubPath: path.trim().replace(/^\/+|\/+$/g, ""),
        githubAutoSync: !!autoSync,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully connected to repository ${validation.fullName}!`,
      repo: updated.githubRepo,
      branch: updated.githubBranch,
      path: updated.githubPath,
      autoSync: updated.githubAutoSync,
      isPrivate: validation.isPrivate,
    });
  } catch (error: any) {
    console.error("GitHub integration error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to configure GitHub integration" },
      { status: 400 }
    );
  }
}

// DELETE /api/workspaces/[workspaceId]/github
export async function DELETE(
  req: Request,
  context: { params: Promise<{ workspaceId: string }> }
) {
  const params = await context.params;
  const user = await getCurrentUser();
  if (!user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const member = await getWorkspaceAndMember(params.workspaceId, user.id);
  if (!member || (member.role !== "OWNER" && member.role !== "ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.workspace.update({
    where: { id: params.workspaceId },
    data: {
      githubRepo: null,
      githubToken: null,
      githubAutoSync: false,
      githubLastSync: null,
    },
  });

  return NextResponse.json({
    success: true,
    message: "GitHub repository disconnected from workspace.",
  });
}
