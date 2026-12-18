"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Shield,
  Mail,
  Bell,
  ArrowRight,
  ArrowLeft,
  Check,
  AlertCircle,
  Loader2,
  Send,
  Eye,
  EyeOff,
  CheckCircle2,
  KeyRound,
  Github,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useBrand } from "@/components/providers/BrandingProvider";
import {
  CARD,
  LABEL,
  INPUT,
  BTN_PRIMARY,
  BTN_GHOST,
  ALERT_ERR,
  ALERT_OK,
} from "@/lib/ui";

type Step = 1 | 2 | 3 | 4;

const SMTP_PRESETS = [
  { label: "Gmail", host: "smtp.gmail.com", port: "587", secure: false },
  { label: "Outlook / 365", host: "smtp.office365.com", port: "587", secure: false },
  { label: "Amazon SES", host: "email-smtp.us-east-1.amazonaws.com", port: "587", secure: false },
  { label: "Custom SMTP", host: "", port: "587", secure: false },
];

export function SetupWizardClient() {
  const router = useRouter();
  const { fullName } = useBrand();
  const [step, setStep] = useState<Step>(1);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Admin & Workspace
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [workspaceName, setWorkspaceName] = useState("Product & Engineering");

  // Step 2: SMTP Server
  const [skipSmtp, setSkipSmtp] = useState(false);
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState("587");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPassword, setSmtpPassword] = useState("");
  const [smtpSecure, setSmtpSecure] = useState(false);
  const [smtpFrom, setSmtpFrom] = useState("boards_ by anace.dev <noreply@anace.dev>");
  const [showSmtpPass, setShowSmtpPass] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [smtpTestResult, setSmtpTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Step 3: Notification Center Rules
  const [notifyWelcomeEmail, setNotifyWelcomeEmail] = useState(true);
  const [notifyWorkspaceInvite, setNotifyWorkspaceInvite] = useState(true);
  const [notifyBoardShare, setNotifyBoardShare] = useState(true);
  const [notifyPasswordReset, setNotifyPasswordReset] = useState(true);

  // Step 4: OAuth Providers (GitHub & Google)
  const [githubOAuthEnabled, setGithubOAuthEnabled] = useState(false);
  const [githubClientId, setGithubClientId] = useState("");
  const [githubClientSecret, setGithubClientSecret] = useState("");
  const [googleOAuthEnabled, setGoogleOAuthEnabled] = useState(false);
  const [googleClientId, setGoogleClientId] = useState("");
  const [googleClientSecret, setGoogleClientSecret] = useState("");

  const validateStep1 = () => {
    setError(null);
    if (!adminName.trim()) {
      setError("Administrator name is required.");
      return false;
    }
    if (!adminEmail.trim() || !adminEmail.includes("@")) {
      setError("A valid administrator email address is required.");
      return false;
    }
    if (adminPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return false;
    }
    if (adminPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return false;
    }
    if (!workspaceName.trim()) {
      setError("Initial workspace name is required.");
      return false;
    }
    return true;
  };

  const handleNextFromStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    setSmtpTestResult(null);
    setError(null);
    try {
      const res = await fetch("/api/setup/test-smtp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: adminEmail || smtpUser,
          smtpHost,
          smtpPort,
          smtpUser,
          smtpPassword,
          smtpSecure,
          smtpFrom,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSmtpTestResult({ success: true, message: data.message });
      } else {
        setSmtpTestResult({ success: false, message: data.error || "SMTP connection failed" });
      }
    } catch (err: any) {
      setSmtpTestResult({ success: false, message: err?.message || "Network error" });
    } finally {
      setTestingSmtp(false);
    }
  };

  const handleCompleteSetup = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/setup/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminName,
          adminEmail,
          adminPassword,
          workspaceName,
          skipSmtp: skipSmtp || !smtpHost.trim(),
          smtpHost,
          smtpPort,
          smtpUser,
          smtpPassword,
          smtpSecure,
          smtpFrom,
          notifyWelcomeEmail,
          notifyWorkspaceInvite,
          notifyBoardShare,
          notifyPasswordReset,
          githubOAuthEnabled,
          githubClientId,
          githubClientSecret,
          googleOAuthEnabled,
          googleClientId,
          googleClientSecret,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to complete platform setup");
      }

      // Automatically sign in the newly created admin
      const signInRes = await signIn("credentials", {
        redirect: false,
        email: adminEmail.trim().toLowerCase(),
        password: adminPassword,
      });

      if (signInRes?.error) {
        router.push("/login");
      } else {
        router.push(data.workspace?.slug ? `/${data.workspace.slug}` : "/");
        router.refresh();
      }
    } catch (err: any) {
      setError(err?.message || "Unexpected error completing setup");
      setSubmitting(false);
    }
  };

  const stepsMeta = [
    { num: 1 as Step, code: "01", title: "Admin & Workspace", icon: Shield },
    { num: 2 as Step, code: "02", title: "Email Server (SMTP)", icon: Mail },
    { num: 3 as Step, code: "03", title: "Notification Center", icon: Bell },
    { num: 4 as Step, code: "04", title: "OAuth & SSO", icon: KeyRound },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EF] dark:bg-[#141312] text-zinc-900 dark:text-zinc-100">
      {/* Minimal 48px Header */}
      <header className="h-12 border-b border-zinc-200 dark:border-zinc-800 px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BrandLogo />
          <span className="px-1.5 py-0.5 rounded-sm text-[10px] font-mono uppercase bg-accent/10 text-accent border border-accent/30">
            first-run setup
          </span>
        </div>
        <ThemeToggle />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-start justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-2xl space-y-6">
          {/* Editorial Heading */}
          <div className="space-y-1.5">
            <p className="font-mono text-xs text-zinc-500">~ / setup / initialize</p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Initialize {fullName}
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Create your platform administrator account, link an outgoing SMTP email server for user invitations, and configure your Notification Center.
            </p>
          </div>

          {/* 4-Step Indicator Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {stepsMeta.map((s) => {
              const Icon = s.icon;
              const isCurrent = step === s.num;
              const isDone = step > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  disabled={s.num > step}
                  onClick={() => s.num < step && setStep(s.num)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    isCurrent
                      ? "border-accent bg-white dark:bg-[#1C1B19]"
                      : isDone
                      ? "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#1C1B19] cursor-pointer hover:border-zinc-400"
                      : "border-zinc-200 dark:border-zinc-800 bg-transparent opacity-60 cursor-not-allowed"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-zinc-400">{s.code}</span>
                    {isDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-ok" />
                    ) : (
                      <Icon className={`w-3.5 h-3.5 ${isCurrent ? "text-accent" : "text-zinc-400"}`} />
                    )}
                  </div>
                  <p className="text-xs font-semibold mt-1 truncate">{s.title}</p>
                </button>
              );
            })}
          </div>

          {error && (
            <div className={ALERT_ERR}>
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: ADMIN & WORKSPACE */}
          {step === 1 && (
            <form onSubmit={handleNextFromStep1} className={`p-6 space-y-5 ${CARD}`}>
              <div className="border-b border-zinc-200 dark:border-zinc-800 pb-3">
                <h2 className="text-sm font-semibold">01. Administrator Account &amp; Workspace</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  This account will have full Platform Administrator privileges.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className={`block ${LABEL}`}>Administrator Name</label>
                  <input
                    type="text"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="Admin Name"
                    className={INPUT}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={`block ${LABEL}`}>Administrator Email</label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@company.com"
                    className={INPUT}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={`block ${LABEL}`}>Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className={INPUT}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={`block ${LABEL}`}>Confirm Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className={INPUT}
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <label className={`block ${LABEL}`}>Initial Workspace Name</label>
                <input
                  type="text"
                  required
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="Product & Engineering"
                  className={INPUT}
                />
                <p className="text-[11px] text-zinc-500">
                  Your primary team workspace for organizing folders, boards, and GitHub sync.
                </p>
              </div>

              <div className="flex justify-end pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button type="submit" className={BTN_PRIMARY}>
                  <span>Continue to Email Server</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: SMTP EMAIL SERVER */}
          {step === 2 && (
            <div className={`p-6 space-y-5 ${CARD}`}>
              <div className="border-b border-zinc-200 dark:border-zinc-800 pb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold">02. Outgoing Email Server (SMTP)</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Link an SMTP server to dispatch user invitations, board shares, and alerts.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-zinc-500 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={skipSmtp}
                    onChange={(e) => setSkipSmtp(e.target.checked)}
                    className="rounded border-zinc-300 dark:border-zinc-700 accent-accent cursor-pointer"
                  />
                  <span>Skip for now (Simulation Mode)</span>
                </label>
              </div>

              {!skipSmtp && (
                <>
                  {/* Quick Provider Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-mono text-zinc-500 mr-1">Presets:</span>
                    {SMTP_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setSmtpHost(preset.host);
                          setSmtpPort(preset.port);
                          setSmtpSecure(preset.secure);
                        }}
                        className={`px-2.5 py-1 text-xs rounded border transition-colors cursor-pointer ${
                          smtpHost === preset.host && preset.host !== ""
                            ? "border-accent text-accent bg-accent/10"
                            : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div className="sm:col-span-2 space-y-1.5">
                      <label className={`block ${LABEL}`}>SMTP Host</label>
                      <input
                        type="text"
                        value={smtpHost}
                        onChange={(e) => setSmtpHost(e.target.value)}
                        placeholder="smtp.gmail.com"
                        className={INPUT}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={`block ${LABEL}`}>Port</label>
                      <input
                        type="number"
                        value={smtpPort}
                        onChange={(e) => setSmtpPort(e.target.value)}
                        placeholder="587"
                        className={`${INPUT} font-mono`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className={`block ${LABEL}`}>SMTP Username / Email</label>
                      <input
                        type="text"
                        value={smtpUser}
                        onChange={(e) => setSmtpUser(e.target.value)}
                        placeholder="notifications@company.com"
                        className={INPUT}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={`block ${LABEL}`}>Password / App Password</label>
                      <div className="relative">
                        <input
                          type={showSmtpPass ? "text" : "password"}
                          value={smtpPassword}
                          onChange={(e) => setSmtpPassword(e.target.value)}
                          placeholder="16-char app password"
                          className={`${INPUT} pr-8`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowSmtpPass(!showSmtpPass)}
                          aria-label="Toggle password visibility"
                          className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                        >
                          {showSmtpPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className={`block ${LABEL}`}>Sender &ldquo;From&rdquo; Display</label>
                    <input
                      type="text"
                      value={smtpFrom}
                      onChange={(e) => setSmtpFrom(e.target.value)}
                      placeholder="boards_ <noreply@company.com>"
                      className={INPUT}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <label className="inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={smtpSecure}
                        onChange={(e) => setSmtpSecure(e.target.checked)}
                        className="rounded border-zinc-300 dark:border-zinc-700 accent-accent cursor-pointer"
                      />
                      <span>Use Direct SSL/TLS (Port 465)</span>
                    </label>

                    <button
                      type="button"
                      onClick={handleTestSmtp}
                      disabled={testingSmtp || !smtpHost.trim() || !smtpUser.trim() || !smtpPassword}
                      className={BTN_GHOST}
                    >
                      {testingSmtp ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5 text-accent" />
                      )}
                      <span>Test Connection ({adminEmail || "email"})</span>
                    </button>
                  </div>

                  {smtpTestResult && (
                    <div className={smtpTestResult.success ? ALERT_OK : ALERT_ERR}>
                      {smtpTestResult.success ? (
                        <Check className="w-4 h-4 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0" />
                      )}
                      <span>{smtpTestResult.message}</span>
                    </div>
                  )}
                </>
              )}

              {skipSmtp && (
                <div className="p-4 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-xs text-zinc-500">
                  SMTP is skipped. Outgoing invitations and notifications will be recorded in the{" "}
                  <strong className="text-zinc-900 dark:text-zinc-100">Email Notification Center</strong>{" "}
                  under Simulation Mode until you configure an SMTP server in Settings.
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button type="button" onClick={() => setStep(1)} className={BTN_GHOST}>
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <button type="button" onClick={() => setStep(3)} className={BTN_PRIMARY}>
                  <span>Continue to Notifications</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: NOTIFICATION CENTER RULES & SUMMARY */}
          {step === 3 && (
            <div className={`p-6 space-y-5 ${CARD}`}>
              <div className="border-b border-zinc-200 dark:border-zinc-800 pb-3">
                <h2 className="text-sm font-semibold">03. Email Notification Center Rules</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Choose which automated platform events dispatch emails. You can change these anytime in Settings.
                </p>
              </div>

              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
                {[
                  {
                    label: "Welcome & Onboarding Emails",
                    desc: "Send credentials and sign-in link when new users register or are created by an admin",
                    checked: notifyWelcomeEmail,
                    onChange: setNotifyWelcomeEmail,
                  },
                  {
                    label: "Workspace & Team Invitations",
                    desc: "Notify users when they are invited to collaborate in a workspace",
                    checked: notifyWorkspaceInvite,
                    onChange: setNotifyWorkspaceInvite,
                  },
                  {
                    label: "Direct Board Sharing Alerts",
                    desc: "Notify collaborators when a canvas board is shared directly with their email",
                    checked: notifyBoardShare,
                    onChange: setNotifyBoardShare,
                  },
                  {
                    label: "Security & Password Reset Alerts",
                    desc: "Notify users when a platform administrator resets their password",
                    checked: notifyPasswordReset,
                    onChange: setNotifyPasswordReset,
                  },
                ].map((item) => (
                  <label
                    key={item.label}
                    className="flex items-center justify-between gap-4 py-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-zinc-500">{item.desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => item.onChange(e.target.checked)}
                      className="rounded border-zinc-300 dark:border-zinc-700 accent-accent h-4 w-4 shrink-0 cursor-pointer"
                    />
                  </label>
                ))}
              </div>

              {/* Setup Review Summary */}
              <div className="p-3.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 space-y-1.5 text-xs font-mono">
                <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-2">
                  Configuration Summary
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-500">admin:</span>
                  <span className="truncate">{adminName} ({adminEmail})</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-500">workspace:</span>
                  <span className="truncate">{workspaceName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-500">smtp:</span>
                  <span className={!skipSmtp && smtpHost.trim() ? "text-ok" : "text-warn"}>
                    {!skipSmtp && smtpHost.trim()
                      ? `${smtpHost.trim()}:${smtpPort}`
                      : "Simulation Mode"}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button type="button" onClick={() => setStep(2)} className={BTN_GHOST}>
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className={BTN_PRIMARY}
                >
                  <span>Continue to OAuth</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: OAUTH & SSO (OPTIONAL) */}
          {step === 4 && (
            <div className={`p-6 space-y-5 ${CARD}`}>
              <div className="pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <h2 className="text-base font-semibold flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-accent" />
                  <span>OAuth &amp; Single Sign-On (Optional)</span>
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Configure GitHub and/or Google OAuth for one-click sign-in. Enabling GitHub OAuth also unlocks Workspace Repository Sync without manual tokens. You can configure or change these anytime in Admin Settings.
                </p>
              </div>

              {/* GitHub OAuth */}
              <div className="p-4 rounded border border-zinc-200 dark:border-zinc-800 space-y-3">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Github className="w-4 h-4 text-zinc-900 dark:text-zinc-100" />
                    <div>
                      <p className="text-xs font-semibold">GitHub OAuth</p>
                      <p className="text-[11px] text-zinc-500">
                        Enables GitHub Sign-In and Workspace Repository Sync
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={githubOAuthEnabled}
                    onChange={(e) => setGithubOAuthEnabled(e.target.checked)}
                    className="rounded border-zinc-300 dark:border-zinc-700 accent-accent h-4 w-4 cursor-pointer"
                  />
                </label>

                {githubOAuthEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="space-y-1">
                      <label className={`block ${LABEL}`}>GitHub Client ID</label>
                      <input
                        type="text"
                        value={githubClientId}
                        onChange={(e) => setGithubClientId(e.target.value)}
                        placeholder="Ov23li..."
                        className={INPUT}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className={`block ${LABEL}`}>GitHub Client Secret</label>
                      <input
                        type="password"
                        value={githubClientSecret}
                        onChange={(e) => setGithubClientSecret(e.target.value)}
                        placeholder="••••••••"
                        className={INPUT}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Google OAuth */}
              <div className="p-4 rounded border border-zinc-200 dark:border-zinc-800 space-y-3">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-accent" />
                    <div>
                      <p className="text-xs font-semibold">Google OAuth</p>
                      <p className="text-[11px] text-zinc-500">
                        Enables Google Sign-In on the login page
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={googleOAuthEnabled}
                    onChange={(e) => setGoogleOAuthEnabled(e.target.checked)}
                    className="rounded border-zinc-300 dark:border-zinc-700 accent-accent h-4 w-4 cursor-pointer"
                  />
                </label>

                {googleOAuthEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="space-y-1">
                      <label className={`block ${LABEL}`}>Google Client ID</label>
                      <input
                        type="text"
                        value={googleClientId}
                        onChange={(e) => setGoogleClientId(e.target.value)}
                        placeholder="xxxx.apps.googleusercontent.com"
                        className={INPUT}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className={`block ${LABEL}`}>Google Client Secret</label>
                      <input
                        type="password"
                        value={googleClientSecret}
                        onChange={(e) => setGoogleClientSecret(e.target.value)}
                        placeholder="••••••••"
                        className={INPUT}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button type="button" onClick={() => setStep(3)} className={BTN_GHOST}>
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={handleCompleteSetup}
                  disabled={submitting}
                  className={BTN_PRIMARY}
                >
                  {submitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>Complete Setup &amp; Launch</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Minimal 40px Footer */}
      <footer className="h-10 border-t border-zinc-200 dark:border-zinc-800 px-4 flex items-center justify-between text-xs text-zinc-500 font-mono">
        <span>{fullName}</span>
        <span>step 0{step} / 04</span>
      </footer>
    </div>
  );
}
