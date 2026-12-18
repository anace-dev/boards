import nodemailer from "nodemailer";
import { db } from "./db";

export type EmailEventType =
  | "WELCOME"
  | "WORKSPACE_INVITE"
  | "BOARD_SHARE"
  | "PASSWORD_RESET"
  | "SMTP_TEST"
  | "BROADCAST"
  | "SYSTEM";

const defaultHost = process.env.SMTP_HOST;
const defaultPort = parseInt(process.env.SMTP_PORT || "587", 10);
const defaultUser = process.env.SMTP_USER;
const defaultPass = process.env.SMTP_PASS || process.env.SMTP_PASSWORD;
const defaultSecure = process.env.SMTP_SECURE === "true" || defaultPort === 465;
const defaultFrom =
  process.env.SMTP_FROM || `"ExcaliSpace" <${defaultUser || "noreply@excalispace.local"}>`;
const appUrl = process.env.NEXTAUTH_URL || "http://localhost:3001";

export async function getTransporterConfig() {
  try {
    const setting = await db.systemSetting.findUnique({
      where: { id: "global" },
    });

    if (setting?.smtpHost && setting?.smtpUser && setting?.smtpPassword) {
      return {
        host: setting.smtpHost,
        port: setting.smtpPort || 587,
        secure: setting.smtpSecure || setting.smtpPort === 465,
        auth: {
          user: setting.smtpUser,
          pass: setting.smtpPassword,
        },
        from: setting.smtpFrom || defaultFrom,
      };
    }
  } catch {
    // Database might not be initialized yet
  }

  if (defaultHost && defaultUser && defaultPass) {
    return {
      host: defaultHost,
      port: defaultPort,
      secure: defaultSecure,
      auth: {
        user: defaultUser,
        pass: defaultPass,
      },
      from: defaultFrom,
    };
  }

  return null;
}

async function isNotificationEnabled(eventType: EmailEventType): Promise<boolean> {
  if (eventType === "SMTP_TEST" || eventType === "BROADCAST" || eventType === "SYSTEM") {
    return true;
  }

  try {
    const setting = await db.systemSetting.findUnique({
      where: { id: "global" },
      select: {
        notifyWelcomeEmail: true,
        notifyWorkspaceInvite: true,
        notifyBoardShare: true,
        notifyPasswordReset: true,
      },
    });
    if (!setting) return true;

    switch (eventType) {
      case "WELCOME":
        return setting.notifyWelcomeEmail;
      case "WORKSPACE_INVITE":
        return setting.notifyWorkspaceInvite;
      case "BOARD_SHARE":
        return setting.notifyBoardShare;
      case "PASSWORD_RESET":
        return setting.notifyPasswordReset;
      default:
        return true;
    }
  } catch {
    return true;
  }
}

async function logEmailEvent({
  eventType,
  recipient,
  subject,
  status,
  errorMessage,
}: {
  eventType: EmailEventType;
  recipient: string;
  subject: string;
  status: "SENT" | "SIMULATED" | "FAILED" | "SKIPPED";
  errorMessage?: string | null;
}) {
  try {
    await db.emailNotificationLog.create({
      data: {
        eventType,
        recipient,
        subject,
        status,
        errorMessage: errorMessage || null,
      },
    });
  } catch (err) {
    console.warn("Could not record EmailNotificationLog:", err);
  }
}

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  customConfig?: any;
  eventType?: EmailEventType;
  bypassToggle?: boolean;
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  customConfig,
  eventType = "SYSTEM",
  bypassToggle = false,
}: SendEmailOptions): Promise<{ success: boolean; status?: string; message?: string }> {
  if (!bypassToggle) {
    const enabled = await isNotificationEnabled(eventType);
    if (!enabled) {
      await logEmailEvent({
        eventType,
        recipient: to,
        subject,
        status: "SKIPPED",
        errorMessage: `Notification rule for ${eventType} is disabled`,
      });
      return {
        success: true,
        status: "SKIPPED",
        message: `Notification skipped (${eventType} disabled in Notification Center)`,
      };
    }
  }

  const config = customConfig || (await getTransporterConfig());

  if (!config) {
    console.log("------------------------------------------------------------");
    console.log(`📨 [SMTP Simulation] (${eventType}) SMTP not configured.`);
    console.log(`   To: ${to}`);
    console.log(`   Subject: ${subject}`);
    console.log(`   Preview: ${text || "See HTML content"}`);
    console.log("------------------------------------------------------------");

    await logEmailEvent({
      eventType,
      recipient: to,
      subject,
      status: "SIMULATED",
      errorMessage: "SMTP server not configured (simulation mode)",
    });

    return {
      success: true,
      status: "SIMULATED",
      message: "Email simulated (SMTP not configured)",
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.auth,
    });

    const info = await transporter.sendMail({
      from: config.from || defaultFrom,
      to,
      subject,
      text: text || subject,
      html,
    });

    console.log(`✅ [Email Sent] (${eventType}) Message ID: ${info.messageId} to ${to}`);

    await logEmailEvent({
      eventType,
      recipient: to,
      subject,
      status: "SENT",
    });

    return {
      success: true,
      status: "SENT",
      message: `Email sent (ID: ${info.messageId})`,
    };
  } catch (error: any) {
    const errMsg = error?.message || "Failed to send email";
    console.error(`❌ [Email Error] (${eventType}) Failed to send email to ${to}:`, error);

    await logEmailEvent({
      eventType,
      recipient: to,
      subject,
      status: "FAILED",
      errorMessage: errMsg,
    });

    return { success: false, status: "FAILED", message: errMsg };
  }
}

function wrapEmailLayout(badge: string, title: string, bodyHtml: string) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #141312; color: #ECEAE4; margin: 0; padding: 24px; }
    .card { max-width: 560px; margin: 0 auto; background: #1C1B19; border: 1px solid #2B2A27; border-radius: 6px; padding: 32px; }
    .brand { font-family: 'IBM Plex Mono', ui-monospace, monospace; font-size: 14px; font-weight: 600; color: #ECEAE4; margin-bottom: 20px; }
    .brand span { color: #EC6E34; }
    .badge { display: inline-block; font-family: 'IBM Plex Mono', ui-monospace, monospace; background: rgba(236, 110, 52, 0.12); border: 1px solid rgba(236, 110, 52, 0.35); color: #EC6E34; padding: 3px 8px; border-radius: 3px; font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 14px; }
    h1 { color: #F8F7F4; font-size: 20px; font-weight: 600; margin: 0 0 12px 0; }
    p { color: #A09C93; font-size: 14px; line-height: 1.6; margin: 0 0 14px 0; }
    .box { background: #141312; border: 1px solid #2B2A27; border-left: 3px solid #EC6E34; padding: 14px 16px; border-radius: 4px; margin: 18px 0; }
    .btn { display: inline-block; background: #EC6E34; color: #141312 !important; text-decoration: none; padding: 10px 22px; border-radius: 4px; font-weight: 600; font-size: 13px; }
    .footer { margin-top: 28px; padding-top: 16px; border-top: 1px solid #2B2A27; color: #78746C; font-family: 'IBM Plex Mono', ui-monospace, monospace; font-size: 11px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">excalispace<span>_</span></div>
    <div class="badge">${badge}</div>
    <h1>${title}</h1>
    ${bodyHtml}
    <div class="footer">
      excalispace_ • self-hosted collaborative canvas platform
    </div>
  </div>
</body>
</html>
  `;
}

// 1. Welcome Email
export async function sendWelcomeEmail({
  to,
  name,
  workspaceName,
  tempPassword,
}: {
  to: string;
  name?: string | null;
  workspaceName?: string;
  tempPassword?: string;
}) {
  const loginUrl = `${appUrl}/login`;
  const displayName = name || to.split("@")[0];

  const bodyHtml = `
    <p>Hello <strong style="color:#ECEAE4;">${displayName}</strong>,</p>
    <p>Your account is ready on <strong style="color:#ECEAE4;">ExcaliSpace</strong>. You now have access to infinite collaborative canvases, Database ERD modeling, animated flow diagrams, and workspace folders.</p>
    ${
      workspaceName || tempPassword
        ? `<div class="box">
             ${workspaceName ? `<p style="margin:0;color:#ECEAE4;"><strong>Workspace:</strong> ${workspaceName}</p>` : ""}
             ${tempPassword ? `<p style="margin:6px 0 0 0;color:#ECEAE4;"><strong>Temporary Password:</strong> <code>${tempPassword}</code></p>` : ""}
           </div>`
        : ""
    }
    <p style="margin: 24px 0;">
      <a href="${loginUrl}" class="btn">Sign In to ExcaliSpace</a>
    </p>
  `;

  return sendEmail({
    to,
    subject: `Welcome to ExcaliSpace`,
    html: wrapEmailLayout("WELCOME", "Welcome to ExcaliSpace", bodyHtml),
    text: `Hello ${displayName}, welcome to ExcaliSpace! Sign in at: ${loginUrl}`,
    eventType: "WELCOME",
  });
}

// 2. Board Sharing Notification Email
export async function sendBoardShareEmail({
  to,
  inviterName,
  boardTitle,
  role,
  boardId,
  isPublic = false,
}: {
  to: string;
  inviterName: string;
  boardTitle: string;
  role: string;
  boardId: string;
  isPublic?: boolean;
}) {
  const boardUrl = `${appUrl}/board/${boardId}`;

  const bodyHtml = `
    <p><strong style="color:#ECEAE4;">${inviterName}</strong> shared a canvas board with you on ExcaliSpace.</p>
    <div class="box">
      <p style="margin:0;font-size:15px;font-weight:600;color:#F8F7F4;">${boardTitle}</p>
      <p style="margin:6px 0 0 0;font-size:12px;color:#A09C93;">
        Permission: <strong style="color:#EC6E34;">${role}</strong>${isPublic ? " • Public link enabled" : ""}
      </p>
    </div>
    <p style="margin: 24px 0;">
      <a href="${boardUrl}" class="btn">Open Canvas Board</a>
    </p>
  `;

  return sendEmail({
    to,
    subject: `${inviterName} shared "${boardTitle}" with you`,
    html: wrapEmailLayout("BOARD SHARE", "Board Shared With You", bodyHtml),
    text: `${inviterName} shared the board "${boardTitle}" (${role}). Open at: ${boardUrl}`,
    eventType: "BOARD_SHARE",
  });
}

// 3. Workspace / Team Invitation Email
export async function sendWorkspaceInviteEmail({
  to,
  inviterName,
  workspaceName,
  role,
  workspaceSlug,
}: {
  to: string;
  inviterName: string;
  workspaceName: string;
  role: string;
  workspaceSlug: string;
}) {
  const workspaceUrl = `${appUrl}/${workspaceSlug}`;

  const bodyHtml = `
    <p><strong style="color:#ECEAE4;">${inviterName}</strong> invited you to collaborate in the <strong style="color:#ECEAE4;">${workspaceName}</strong> workspace.</p>
    <div class="box">
      <p style="margin:0;font-size:15px;font-weight:600;color:#F8F7F4;">${workspaceName}</p>
      <p style="margin:6px 0 0 0;font-size:12px;color:#A09C93;">Assigned Role: <strong style="color:#EC6E34;">${role}</strong></p>
    </div>
    <p style="margin: 24px 0;">
      <a href="${workspaceUrl}" class="btn">Open Workspace</a>
    </p>
  `;

  return sendEmail({
    to,
    subject: `Invitation to workspace "${workspaceName}" on ExcaliSpace`,
    html: wrapEmailLayout("WORKSPACE INVITE", "You've Been Invited to a Workspace", bodyHtml),
    text: `${inviterName} invited you to the workspace "${workspaceName}" (${role}). Open at: ${workspaceUrl}`,
    eventType: "WORKSPACE_INVITE",
  });
}

// 4. Password Reset Notification Email
export async function sendPasswordResetEmail({
  to,
  name,
}: {
  to: string;
  name?: string | null;
}) {
  const loginUrl = `${appUrl}/login`;
  const displayName = name || to.split("@")[0];

  const bodyHtml = `
    <p>Hello <strong style="color:#ECEAE4;">${displayName}</strong>,</p>
    <p>A platform administrator has reset your account password on ExcaliSpace. Please contact your administrator for your new credentials and update your password after signing in.</p>
    <p style="margin: 24px 0;">
      <a href="${loginUrl}" class="btn">Sign In to ExcaliSpace</a>
    </p>
  `;

  return sendEmail({
    to,
    subject: `Your ExcaliSpace password was reset`,
    html: wrapEmailLayout("SECURITY", "Password Reset Notification", bodyHtml),
    text: `Hello ${displayName}, your ExcaliSpace password was reset by an administrator. Sign in at: ${loginUrl}`,
    eventType: "PASSWORD_RESET",
  });
}

// 5. Admin Broadcast / Custom Platform Notification
export async function sendBroadcastEmail({
  to,
  subject,
  message,
  senderName,
}: {
  to: string;
  subject: string;
  message: string;
  senderName: string;
}) {
  const safeHtml = message
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br/>");

  const bodyHtml = `
    <p style="color:#ECEAE4;">${safeHtml}</p>
    <div class="box">
      <p style="margin:0;font-size:12px;color:#A09C93;">Sent by platform administrator: <strong style="color:#ECEAE4;">${senderName}</strong></p>
    </div>
  `;

  return sendEmail({
    to,
    subject,
    html: wrapEmailLayout("NOTIFICATION", subject, bodyHtml),
    text: `${message}\n\n— ${senderName} (ExcaliSpace)`,
    eventType: "BROADCAST",
    bypassToggle: true,
  });
}
