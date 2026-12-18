import { NextAuthOptions, getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { getOAuthConfig } from "./oauth-config";

const credentialsProvider = CredentialsProvider({
  name: "credentials",
  credentials: {
    email: { label: "Email", type: "email" },
    password: { label: "Password", type: "password" },
  },
  async authorize(credentials) {
    if (!credentials?.email || !credentials?.password) {
      throw new Error("Email and password are required");
    }

    const user = await db.user.findUnique({
      where: { email: credentials.email.toLowerCase().trim() },
    });

    if (!user || !user.passwordHash) {
      throw new Error("Invalid email or password");
    }

    const isMatch = await bcrypt.compare(credentials.password, user.passwordHash);
    if (!isMatch) {
      throw new Error("Invalid email or password");
    }

    await db.user
      .update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      })
      .catch((e) => console.error("Error updating last login:", e));

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      isPlatformAdmin: user.isPlatformAdmin,
      accentColor: user.accentColor,
      preferredTheme: user.preferredTheme,
      githubConnected: Boolean(user.githubAccessToken),
      githubUsername: user.githubUsername,
    };
  },
});

const sharedCallbacks: NextAuthOptions["callbacks"] = {
  async signIn({ user, account, profile }) {
    if (!account || (account.provider !== "github" && account.provider !== "google")) {
      return true;
    }

    try {
      // Check if caller is already logged in (e.g. linking GitHub from Workspace modal)
      let targetUser = null;
      try {
        const existingSession = await getServerSession(authOptions);
        if (existingSession?.user?.id) {
          targetUser = await db.user.findUnique({
            where: { id: existingSession.user.id },
          });
        }
      } catch {
        // Ignore session lookup errors during fresh sign-in
      }

      if (account.provider === "github") {
        const githubAccountId = String(account.providerAccountId);
        const githubAccessToken = account.access_token || null;
        const ghProfile = profile as { login?: string; name?: string; email?: string } | undefined;
        const githubUsername = ghProfile?.login || null;
        const normalizedEmail = (
          user.email ||
          ghProfile?.email ||
          `${githubUsername || githubAccountId}@users.noreply.github.com`
        )
          .toLowerCase()
          .trim();

        if (!targetUser) {
          targetUser = await db.user.findUnique({ where: { githubAccountId } });
        }
        if (!targetUser && normalizedEmail) {
          targetUser = await db.user.findUnique({ where: { email: normalizedEmail } });
        }

        if (targetUser) {
          if (targetUser.githubAccountId !== githubAccountId) {
            await db.user.updateMany({
              where: { githubAccountId, NOT: { id: targetUser.id } },
              data: { githubAccountId: null, githubAccessToken: null, githubUsername: null },
            });
          }

          targetUser = await db.user.update({
            where: { id: targetUser.id },
            data: {
              githubAccountId,
              githubUsername,
              githubAccessToken,
              lastLoginAt: new Date(),
              name: targetUser.name || user.name || ghProfile?.name || githubUsername,
            },
          });
        } else {
          const displayName =
            user.name || ghProfile?.name || githubUsername || normalizedEmail.split("@")[0];
          const baseSlug =
            (githubUsername || normalizedEmail.split("@")[0])
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-+|-+$/g, "") || "workspace";
          const uniqueSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 8)}`;
          const existingUserCount = await db.user.count();

          targetUser = await db.user.create({
            data: {
              email: normalizedEmail,
              name: displayName,
              passwordHash: null,
              isPlatformAdmin: existingUserCount === 0,
              accentColor: "#C2410C",
              preferredTheme: "dark",
              githubAccountId,
              githubUsername,
              githubAccessToken,
              lastLoginAt: new Date(),
              workspaces: {
                create: {
                  role: "OWNER",
                  workspace: {
                    create: {
                      name: `${displayName}'s Workspace`,
                      slug: uniqueSlug,
                    },
                  },
                },
              },
            },
          });
        }
      } else if (account.provider === "google") {
        const googleProfile = profile as { name?: string; email?: string } | undefined;
        const normalizedEmail = (user.email || googleProfile?.email || "").toLowerCase().trim();
        if (!normalizedEmail) {
          return false;
        }

        if (!targetUser) {
          targetUser = await db.user.findUnique({ where: { email: normalizedEmail } });
        }

        if (targetUser) {
          targetUser = await db.user.update({
            where: { id: targetUser.id },
            data: {
              lastLoginAt: new Date(),
              name: targetUser.name || user.name || googleProfile?.name || normalizedEmail.split("@")[0],
            },
          });
        } else {
          const displayName = user.name || googleProfile?.name || normalizedEmail.split("@")[0];
          const baseSlug =
            normalizedEmail
              .split("@")[0]
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-+|-+$/g, "") || "workspace";
          const uniqueSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 8)}`;
          const existingUserCount = await db.user.count();

          targetUser = await db.user.create({
            data: {
              email: normalizedEmail,
              name: displayName,
              passwordHash: null,
              isPlatformAdmin: existingUserCount === 0,
              accentColor: "#C2410C",
              preferredTheme: "dark",
              lastLoginAt: new Date(),
              workspaces: {
                create: {
                  role: "OWNER",
                  workspace: {
                    create: {
                      name: `${displayName}'s Workspace`,
                      slug: uniqueSlug,
                    },
                  },
                },
              },
            },
          });
        }
      }

      if (!targetUser) return false;

      user.id = targetUser.id;
      user.email = targetUser.email;
      user.name = targetUser.name;
      user.isPlatformAdmin = targetUser.isPlatformAdmin;
      user.accentColor = targetUser.accentColor;
      user.preferredTheme = targetUser.preferredTheme;
      user.githubConnected = Boolean(targetUser.githubAccessToken);
      user.githubUsername = targetUser.githubUsername;

      return true;
    } catch (err) {
      console.error(`${account.provider} OAuth signIn error:`, err);
      return false;
    }
  },

  async jwt({ token, user, trigger, session }) {
    if (user) {
      token.id = user.id;
      token.email = user.email;
      token.name = user.name;
      token.isPlatformAdmin = user.isPlatformAdmin;
      token.accentColor = user.accentColor;
      token.preferredTheme = user.preferredTheme;
      token.githubConnected = user.githubConnected;
      token.githubUsername = user.githubUsername;
    }
    if (trigger === "update" && session) {
      if (session.name !== undefined) token.name = session.name;
      if (session.accentColor !== undefined) token.accentColor = session.accentColor;
      if (session.preferredTheme !== undefined) token.preferredTheme = session.preferredTheme;
      if (session.githubConnected !== undefined) token.githubConnected = session.githubConnected;
      if (session.githubUsername !== undefined) token.githubUsername = session.githubUsername;
    }
    return token;
  },

  async session({ session, token }) {
    if (token && session.user) {
      session.user.id = token.id as string;
      session.user.email = token.email as string;
      session.user.name = token.name as string | null;
      session.user.isPlatformAdmin = !!token.isPlatformAdmin;
      session.user.accentColor = (token.accentColor as string) || "#C2410C";
      session.user.preferredTheme = (token.preferredTheme as string) || "dark";
      session.user.githubConnected = Boolean(token.githubConnected);
      session.user.githubUsername = (token.githubUsername as string) || null;
    }
    return session;
  },
};

/**
 * Static authOptions used by getServerSession() for JWT decoding.
 */
export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  providers: [credentialsProvider],
  callbacks: sharedCallbacks,
  secret: process.env.NEXTAUTH_SECRET || "default_development_secret_key_excalispace",
};

/**
 * Dynamic authOptions loader for NextAuth route handler — reads live GitHub & Google
 * OAuth settings from PostgreSQL SystemSetting without requiring a server restart.
 */
export async function getAuthOptions(): Promise<NextAuthOptions> {
  const oauth = await getOAuthConfig();

  const providers: NextAuthOptions["providers"] = [credentialsProvider];

  if (oauth.github.enabled) {
    providers.push(
      GithubProvider({
        clientId: oauth.github.clientId,
        clientSecret: oauth.github.clientSecret,
        authorization: {
          params: {
            scope: "read:user user:email repo",
          },
        },
      })
    );
  }

  if (oauth.google.enabled) {
    providers.push(
      GoogleProvider({
        clientId: oauth.google.clientId,
        clientSecret: oauth.google.clientSecret,
      })
    );
  }

  return {
    ...authOptions,
    providers,
  };
}

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  return session?.user;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
