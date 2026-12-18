import { NextResponse } from "next/server";
import { getOAuthConfig } from "@/lib/oauth-config";

export const dynamic = "force-dynamic";

export async function GET() {
  const oauth = await getOAuthConfig();
  return NextResponse.json({
    github: oauth.github.enabled,
    google: oauth.google.enabled,
  });
}
