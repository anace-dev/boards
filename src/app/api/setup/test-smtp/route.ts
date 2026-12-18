import { NextResponse } from "next/server";
import { getSetupStatus } from "@/lib/setup";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const status = await getSetupStatus();

    // Allow during initial setup OR if authenticated as Platform Admin
    if (!status.needsSetup) {
      const user = await getCurrentUser();
      if (!user?.id) {
        return NextResponse.json({ error: "Setup already completed" }, { status: 403 });
      }
      const dbUser = await db.user.findUnique({
        where: { id: user.id },
        select: { isPlatformAdmin: true },
      });
      if (!dbUser?.isPlatformAdmin) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const { to, smtpHost, smtpPort, smtpUser, smtpPassword, smtpSecure, smtpFrom } =
      await req.json();

    if (!smtpHost?.trim() || !smtpUser?.trim() || !smtpPassword) {
      return NextResponse.json(
        { error: "SMTP Host, Username, and Password are required to test the connection." },
        { status: 400 }
      );
    }

    const targetEmail = (to || smtpUser).trim();
    const portNum = parseInt(smtpPort, 10) || 587;

    const customConfig = {
      host: smtpHost.trim(),
      port: portNum,
      secure: smtpSecure === true || portNum === 465,
      auth: {
        user: smtpUser.trim(),
        pass: smtpPassword,
      },
      from: smtpFrom?.trim() || `"ExcaliSpace" <${smtpUser.trim()}>`,
    };

    const html = `
      <div style="font-family: 'IBM Plex Sans', sans-serif; background: #141312; color: #ECEAE4; padding: 24px;">
        <div style="max-width: 480px; margin: 0 auto; background: #1C1B19; border: 1px solid #2B2A27; border-radius: 6px; padding: 24px;">
          <div style="font-family: monospace; font-weight: 600; margin-bottom: 12px;">excalispace<span style="color:#EC6E34;">_</span></div>
          <h2 style="margin: 0 0 8px 0; font-size: 18px; color: #F8F7F4;">SMTP Verification Successful</h2>
          <p style="font-size: 13px; color: #A09C93; line-height: 1.5;">
            Your outgoing mail server is verified and ready to send user invitations and platform notifications.
          </p>
          <div style="background: #141312; border: 1px solid #2B2A27; border-left: 3px solid #EC6E34; padding: 12px; margin-top: 16px; font-family: monospace; font-size: 12px;">
            <div>Host: ${smtpHost.trim()}:${portNum}</div>
            <div>User: ${smtpUser.trim()}</div>
            <div>Verified: ${new Date().toISOString()}</div>
          </div>
        </div>
      </div>
    `;

    const result = await sendEmail({
      to: targetEmail,
      subject: "ExcaliSpace — SMTP Setup Verification",
      html,
      text: `ExcaliSpace SMTP verified (${smtpHost.trim()}:${portNum}).`,
      customConfig,
      eventType: "SMTP_TEST",
      bypassToggle: true,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.message || "SMTP connection failed" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Verification email sent to ${targetEmail}`,
    });
  } catch (error: any) {
    console.error("Setup SMTP test failed:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to test SMTP connection" },
      { status: 500 }
    );
  }
}
