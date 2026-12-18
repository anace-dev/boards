import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOAuthConfig } from "@/lib/oauth-config";
import { db } from "@/lib/db";
import { listUserGitHubRepos } from "@/lib/github";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const oauth = await getOAuthConfig();
  const oauthConfigured = oauth.github.enabled;

  const dbUser = await db.user.findUnique({
    where: { id: user.id },
    select: {
      githubAccessToken: true,
      githubUsername: true,
    },
  });

  if (!dbUser?.githubAccessToken) {
    return NextResponse.json({
      oauthConfigured,
      githubConnected: false,
      githubUsername: dbUser?.githubUsername || null,
      repos: [],
    });
  }

  try {
    const repos = await listUserGitHubRepos(dbUser.githubAccessToken);
    return NextResponse.json({
      oauthConfigured,
      githubConnected: true,
      githubUsername: dbUser.githubUsername || null,
      repos,
    });
  } catch (err: any) {
    if (err?.status === 401) {
      return NextResponse.json({
        oauthConfigured,
        githubConnected: false,
        tokenExpired: true,
        githubUsername: dbUser.githubUsername || null,
        repos: [],
      });
    }
    console.error("Failed to list GitHub repos:", err);
    return NextResponse.json(
      {
        oauthConfigured,
        githubConnected: true,
        githubUsername: dbUser.githubUsername || null,
        repos: [],
        error: err?.message || "Failed to fetch repositories from GitHub",
      },
      { status: 502 }
    );
  }
}
