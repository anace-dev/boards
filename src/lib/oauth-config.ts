import { db } from "./db";

export interface OAuthProviderConfig {
  enabled: boolean;
  clientId: string;
  clientSecret: string;
  configured: boolean;
}

export interface PlatformOAuthConfig {
  github: OAuthProviderConfig;
  google: OAuthProviderConfig;
}

/**
 * Loads live GitHub and Google OAuth configuration from SystemSetting (PostgreSQL),
 * falling back to environment variables only when DB fields are unset.
 */
export async function getOAuthConfig(): Promise<PlatformOAuthConfig> {
  let setting: {
    githubOAuthEnabled: boolean;
    githubClientId: string | null;
    githubClientSecret: string | null;
    googleOAuthEnabled: boolean;
    googleClientId: string | null;
    googleClientSecret: string | null;
  } | null = null;

  try {
    setting = await db.systemSetting.findUnique({
      where: { id: "global" },
      select: {
        githubOAuthEnabled: true,
        githubClientId: true,
        githubClientSecret: true,
        googleOAuthEnabled: true,
        googleClientId: true,
        googleClientSecret: true,
      },
    });
  } catch (err) {
    console.warn("getOAuthConfig: failed to query SystemSetting, falling back to env:", err);
  }

  const envGithubId = process.env.GITHUB_ID?.trim() || "";
  const envGithubSecret = process.env.GITHUB_SECRET?.trim() || "";
  const envGoogleId = process.env.GOOGLE_CLIENT_ID?.trim() || "";
  const envGoogleSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";

  const githubClientId = (setting?.githubClientId ?? "").trim() || envGithubId;
  const githubClientSecret = (setting?.githubClientSecret ?? "").trim() || envGithubSecret;
  // If a DB record exists, respect its explicit toggle; if no DB record exists yet, allow env fallback
  const githubToggle = setting ? setting.githubOAuthEnabled : Boolean(envGithubId && envGithubSecret);
  const githubConfigured = Boolean(githubClientId && githubClientSecret);

  const googleClientId = (setting?.googleClientId ?? "").trim() || envGoogleId;
  const googleClientSecret = (setting?.googleClientSecret ?? "").trim() || envGoogleSecret;
  const googleToggle = setting ? setting.googleOAuthEnabled : Boolean(envGoogleId && envGoogleSecret);
  const googleConfigured = Boolean(googleClientId && googleClientSecret);

  return {
    github: {
      enabled: githubToggle && githubConfigured,
      clientId: githubClientId,
      clientSecret: githubClientSecret,
      configured: githubConfigured,
    },
    google: {
      enabled: googleToggle && googleConfigured,
      clientId: googleClientId,
      clientSecret: googleClientSecret,
      configured: googleConfigured,
    },
  };
}
