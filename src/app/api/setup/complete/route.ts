import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getSetupStatus } from "@/lib/setup";
import { sendWelcomeEmail } from "@/lib/email";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(req: Request) {
  try {
    const status = await getSetupStatus();
    if (!status.needsSetup) {
      return NextResponse.json(
        { error: "Platform setup has already been completed." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      adminName,
      adminEmail,
      adminPassword,
      workspaceName,
      skipSmtp = false,
      smtpHost,
      smtpPort,
      smtpUser,
      smtpPassword,
      smtpSecure,
      smtpFrom,
      notifyWelcomeEmail = true,
      notifyWorkspaceInvite = true,
      notifyBoardShare = true,
      notifyPasswordReset = true,
      githubOAuthEnabled = false,
      githubClientId,
      githubClientSecret,
      googleOAuthEnabled = false,
      googleClientId,
      googleClientSecret,
    } = body;

    if (!adminName?.trim() || !adminEmail?.trim() || !adminPassword || adminPassword.length < 6) {
      return NextResponse.json(
        { error: "Admin name, valid email, and password (min 6 characters) are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = adminEmail.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(adminPassword, 10);

    // 1. Create or promote Platform Administrator
    const adminUser = await db.user.upsert({
      where: { email: normalizedEmail },
      update: {
        name: adminName.trim(),
        passwordHash,
        isPlatformAdmin: true,
      },
      create: {
        email: normalizedEmail,
        name: adminName.trim(),
        passwordHash,
        isPlatformAdmin: true,
      },
    });

    // 2. Ensure Initial Workspace exists for Admin
    const wsName = workspaceName?.trim() || "Engineering Workspace";
    let baseSlug = slugify(wsName) || "workspace";

    let workspace = await db.workspace.findFirst({
      where: {
        members: {
          some: { userId: adminUser.id },
        },
      },
    });

    if (!workspace) {
      const existingSlug = await db.workspace.findUnique({ where: { slug: baseSlug } });
      const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

      workspace = await db.workspace.create({
        data: {
          name: wsName,
          slug: finalSlug,
          members: {
            create: {
              userId: adminUser.id,
              role: "OWNER",
            },
          },
        },
      });
    }

    // 3. Persist SystemSetting (SMTP + Notification Center + OAuth + setupCompleted = true)
    const settingUpdate: any = {
      setupCompleted: true,
      notifyWelcomeEmail: !!notifyWelcomeEmail,
      notifyWorkspaceInvite: !!notifyWorkspaceInvite,
      notifyBoardShare: !!notifyBoardShare,
      notifyPasswordReset: !!notifyPasswordReset,
      githubOAuthEnabled: !!githubOAuthEnabled && !!githubClientId?.trim() && !!githubClientSecret?.trim(),
      githubClientId: githubClientId?.trim() || null,
      githubClientSecret: githubClientSecret?.trim() || null,
      googleOAuthEnabled: !!googleOAuthEnabled && !!googleClientId?.trim() && !!googleClientSecret?.trim(),
      googleClientId: googleClientId?.trim() || null,
      googleClientSecret: googleClientSecret?.trim() || null,
    };

    if (!skipSmtp && smtpHost?.trim()) {
      settingUpdate.smtpHost = smtpHost.trim();
      settingUpdate.smtpPort = parseInt(smtpPort, 10) || 587;
      settingUpdate.smtpUser = smtpUser?.trim() || null;
      if (smtpPassword) {
        settingUpdate.smtpPassword = smtpPassword;
      }
      settingUpdate.smtpSecure = !!smtpSecure;
      settingUpdate.smtpFrom =
        smtpFrom?.trim() || `ExcaliSpace <${smtpUser?.trim() || "noreply@excalispace.local"}>`;
    }

    await db.systemSetting.upsert({
      where: { id: "global" },
      update: settingUpdate,
      create: {
        id: "global",
        ...settingUpdate,
      },
    });

    // 4. Dispatch initial Welcome Email (recorded in Email Notification Center)
    await sendWelcomeEmail({
      to: adminUser.email,
      name: adminUser.name,
      workspaceName: workspace.name,
    });

    return NextResponse.json({
      success: true,
      admin: {
        id: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
      },
      workspace: {
        id: workspace.id,
        name: workspace.name,
        slug: workspace.slug,
      },
    });
  } catch (error: any) {
    console.error("Failed to complete platform setup:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to complete platform setup" },
      { status: 500 }
    );
  }
}
