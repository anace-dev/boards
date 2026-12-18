import { db } from "./db";

export interface SetupStatus {
  needsSetup: boolean;
  hasUsers: boolean;
  hasAdmin: boolean;
  setupCompleted: boolean;
  smtpConfigured: boolean;
}

export async function getSetupStatus(): Promise<SetupStatus> {
  const [userCount, adminCount, setting] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { isPlatformAdmin: true } }),
    db.systemSetting.findUnique({ where: { id: "global" } }),
  ]);

  const hasUsers = userCount > 0;
  const hasAdmin = adminCount > 0;
  const setupCompleted = !!setting?.setupCompleted;
  const smtpConfigured = !!(
    (setting?.smtpHost && setting?.smtpUser && setting?.smtpPassword) ||
    (process.env.SMTP_HOST && process.env.SMTP_USER && (process.env.SMTP_PASSWORD || process.env.SMTP_PASS))
  );

  // Setup is required if no platform admin exists yet OR onboarding has not been marked completed
  const needsSetup = !hasAdmin || !setupCompleted;

  return {
    needsSetup,
    hasUsers,
    hasAdmin,
    setupCompleted,
    smtpConfigured,
  };
}
