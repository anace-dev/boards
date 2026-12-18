import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendBroadcastEmail, getTransporterConfig } from "@/lib/email";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user?.id) return { error: "Unauthorized", status: 401 };

  const dbUser = await db.user.findUnique({
    where: { id: user.id },
    select: { id: true, name: true, email: true, isPlatformAdmin: true },
  });

  if (!dbUser?.isPlatformAdmin) {
    return { error: "Forbidden: Platform Administrator access required", status: 403 };
  }

  return { user: dbUser };
}

/**
 * GET /api/system/notifications
 * Returns notification rules, delivery KPIs, SMTP status, and delivery audit logs
 */
export async function GET(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(req.url);
    const eventType = searchParams.get("eventType");
    const status = searchParams.get("status");

    const where: any = {};
    if (eventType && eventType !== "ALL") where.eventType = eventType;
    if (status && status !== "ALL") where.status = status;

    const [setting, transporterConfig, logs, total, sent, simulated, failed, skipped] =
      await Promise.all([
        db.systemSetting.findUnique({ where: { id: "global" } }),
        getTransporterConfig(),
        db.emailNotificationLog.findMany({
          where,
          orderBy: { createdAt: "desc" },
          take: 100,
        }),
        db.emailNotificationLog.count(),
        db.emailNotificationLog.count({ where: { status: "SENT" } }),
        db.emailNotificationLog.count({ where: { status: "SIMULATED" } }),
        db.emailNotificationLog.count({ where: { status: "FAILED" } }),
        db.emailNotificationLog.count({ where: { status: "SKIPPED" } }),
      ]);

    return NextResponse.json({
      smtpConfigured: !!transporterConfig,
      smtpHost: transporterConfig?.host || null,
      rules: {
        notifyWelcomeEmail: setting?.notifyWelcomeEmail ?? true,
        notifyWorkspaceInvite: setting?.notifyWorkspaceInvite ?? true,
        notifyBoardShare: setting?.notifyBoardShare ?? true,
        notifyPasswordReset: setting?.notifyPasswordReset ?? true,
      },
      stats: {
        total,
        sent,
        simulated,
        failed,
        skipped,
      },
      logs,
    });
  } catch (error: any) {
    console.error("Failed to fetch notification center data:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to load notification center" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/system/notifications
 * Update automated email notification rule toggles
 */
export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const updateData: any = {};

    if (body.notifyWelcomeEmail !== undefined)
      updateData.notifyWelcomeEmail = !!body.notifyWelcomeEmail;
    if (body.notifyWorkspaceInvite !== undefined)
      updateData.notifyWorkspaceInvite = !!body.notifyWorkspaceInvite;
    if (body.notifyBoardShare !== undefined)
      updateData.notifyBoardShare = !!body.notifyBoardShare;
    if (body.notifyPasswordReset !== undefined)
      updateData.notifyPasswordReset = !!body.notifyPasswordReset;

    const updated = await db.systemSetting.upsert({
      where: { id: "global" },
      update: updateData,
      create: {
        id: "global",
        ...updateData,
      },
    });

    return NextResponse.json({
      success: true,
      rules: {
        notifyWelcomeEmail: updated.notifyWelcomeEmail,
        notifyWorkspaceInvite: updated.notifyWorkspaceInvite,
        notifyBoardShare: updated.notifyBoardShare,
        notifyPasswordReset: updated.notifyPasswordReset,
      },
    });
  } catch (error: any) {
    console.error("Failed to update notification rules:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to update notification rules" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/system/notifications
 * Dispatch a broadcast notification or clear logs
 */
export async function POST(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();

    if (body.action === "clear_logs") {
      await db.emailNotificationLog.deleteMany({});
      return NextResponse.json({ success: true, message: "Notification logs cleared." });
    }

    if (body.action === "broadcast") {
      const { target = "all", customEmail, subject, message } = body;

      if (!subject?.trim() || !message?.trim()) {
        return NextResponse.json(
          { error: "Subject and message are required." },
          { status: 400 }
        );
      }

      let recipients: string[] = [];
      if (target === "custom") {
        if (!customEmail?.trim()) {
          return NextResponse.json(
            { error: "Recipient email is required for single delivery." },
            { status: 400 }
          );
        }
        recipients = [customEmail.trim()];
      } else {
        const users = await db.user.findMany({ select: { email: true } });
        recipients = users.map((u) => u.email);
      }

      const senderName = auth.user.name || auth.user.email;
      let sentCount = 0;
      let failedCount = 0;

      for (const recipient of recipients) {
        const res = await sendBroadcastEmail({
          to: recipient,
          subject: subject.trim(),
          message: message.trim(),
          senderName,
        });
        if (res.success) sentCount++;
        else failedCount++;
      }

      return NextResponse.json({
        success: true,
        message: `Notification dispatched to ${sentCount} recipient${sentCount !== 1 ? "s" : ""}${
          failedCount > 0 ? ` (${failedCount} failed)` : ""
        }.`,
        sentCount,
        failedCount,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Notification center action error:", error);
    return NextResponse.json(
      { error: error?.message || "Action failed" },
      { status: 500 }
    );
  }
}
