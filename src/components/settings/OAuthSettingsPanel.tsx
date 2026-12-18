"use client";

import React, { useState, useEffect } from "react";
import {
  KeyRound,
  Github,
  Shield,
  Check,
  AlertCircle,
  Loader2,
  Copy,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  CARD,
  LABEL,
  INPUT,
  BTN_PRIMARY,
  ALERT_ERR,
  ALERT_OK,
} from "@/lib/ui";

export function OAuthSettingsPanel() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [githubEnabled, setGithubEnabled] = useState(false);
  const [githubClientId, setGithubClientId] = useState("");
  const [githubClientSecret, setGithubClientSecret] = useState("");
  const [githubSecretConfigured, setGithubSecretConfigured] = useState(false);
  const [showGithubSecret, setShowGithubSecret] = useState(false);

  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [googleClientId, setGoogleClientId] = useState("");
  const [googleClientSecret, setGoogleClientSecret] = useState("");
  const [googleSecretConfigured, setGoogleSecretConfigured] = useState(false);
  const [showGoogleSecret, setShowGoogleSecret] = useState(false);

  const [origin, setOrigin] = useState("http://localhost:3001");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
    setLoading(true);
    fetch("/api/system/settings")
      .then((res) => res.json())
      .then((data) => {
        setGithubEnabled(!!data.githubOAuthEnabled);
        setGithubClientId(data.githubClientId || "");
        setGithubSecretConfigured(!!data.githubClientSecretConfigured);
        setGoogleEnabled(!!data.googleOAuthEnabled);
        setGoogleClientId(data.googleClientId || "");
        setGoogleSecretConfigured(!!data.googleClientSecretConfigured);
      })
      .catch((err) => {
        console.error("Failed to load OAuth settings:", err);
        setMsg({ type: "error", text: "Failed to load OAuth configuration" });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);

    if (githubEnabled && (!githubClientId.trim() || (!githubSecretConfigured && !githubClientSecret.trim()))) {
      setMsg({
        type: "error",
        text: "GitHub Client ID and Client Secret are required when GitHub OAuth is enabled.",
      });
      setSaving(false);
      return;
    }

    if (googleEnabled && (!googleClientId.trim() || (!googleSecretConfigured && !googleClientSecret.trim()))) {
      setMsg({
        type: "error",
        text: "Google Client ID and Client Secret are required when Google OAuth is enabled.",
      });
      setSaving(false);
      return;
    }

    try {
      const res = await fetch("/api/system/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          githubOAuthEnabled: githubEnabled,
          githubClientId: githubClientId.trim(),
          githubClientSecret: githubClientSecret.trim() || undefined,
          googleOAuthEnabled: googleEnabled,
          googleClientId: googleClientId.trim(),
          googleClientSecret: googleClientSecret.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save OAuth settings");
      }

      setGithubSecretConfigured(!!data.githubClientSecretConfigured);
      setGoogleSecretConfigured(!!data.googleClientSecretConfigured);
      setGithubClientSecret("");
      setGoogleClientSecret("");
      setMsg({
        type: "success",
        text: "OAuth settings saved! Changes take effect immediately on login and workspaces.",
      });
    } catch (err: any) {
      setMsg({ type: "error", text: err?.message || "Failed to save OAuth settings" });
    } finally {
      setSaving(false);
    }
  };

  const githubCallback = `${origin}/api/auth/callback/github`;
  const googleCallback = `${origin}/api/auth/callback/google`;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <p className="text-[11px] font-mono text-zinc-500">~ / settings / oauth</p>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2 mt-1">
          <KeyRound className="w-5 h-5 text-accent" />
          <span>OAuth &amp; Single Sign-On</span>
        </h2>
        <p className="text-xs text-zinc-500 mt-1">
          Configure GitHub and Google OAuth providers. Enabled providers appear on the login page; GitHub OAuth also unlocks Workspace Repository Sync without manual access tokens.
        </p>
      </div>

      {msg && (
        <div className={msg.type === "success" ? ALERT_OK : ALERT_ERR}>
          {msg.type === "success" ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{msg.text}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs font-mono text-zinc-500">
          <Loader2 className="w-4 h-4 animate-spin text-accent" />
          <span>Loading OAuth providers...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-5">
          {/* GitHub OAuth Card */}
          <div className={`p-5 space-y-4 ${CARD}`}>
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-start gap-2.5">
                <Github className="w-4 h-4 text-zinc-900 dark:text-zinc-100 mt-0.5 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <span>GitHub OAuth</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.2 rounded-sm border ${
                        githubEnabled
                          ? "bg-ok/10 text-ok border-ok/30"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700"
                      }`}
                    >
                      {githubEnabled ? "ENABLED" : "DISABLED"}
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Enables Sign in with GitHub and activates Workspace ↔ GitHub Repository Sync.
                  </p>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-mono cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={githubEnabled}
                  onChange={(e) => setGithubEnabled(e.target.checked)}
                  className="rounded border-zinc-300 dark:border-zinc-700 accent-accent h-4 w-4 cursor-pointer"
                />
                <span>Enable</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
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
                <div className="relative">
                  <input
                    type={showGithubSecret ? "text" : "password"}
                    value={githubClientSecret}
                    onChange={(e) => setGithubClientSecret(e.target.value)}
                    placeholder={githubSecretConfigured ? "•••••••• (blank to keep)" : "Enter client secret"}
                    className={`${INPUT} pr-9`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowGithubSecret((v) => !v)}
                    aria-label="Toggle GitHub secret visibility"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    {showGithubSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                  Authorization Callback URL
                </p>
                <p className="text-xs font-mono text-zinc-700 dark:text-zinc-300 truncate">
                  {githubCallback}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("github", githubCallback)}
                className="px-2 py-1 rounded border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-mono inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {copiedKey === "github" ? (
                  <>
                    <Check className="w-3 h-3 text-ok" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Google OAuth Card */}
          <div className={`p-5 space-y-4 ${CARD}`}>
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <span>Google OAuth</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.2 rounded-sm border ${
                        googleEnabled
                          ? "bg-ok/10 text-ok border-ok/30"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700"
                      }`}
                    >
                      {googleEnabled ? "ENABLED" : "DISABLED"}
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Enables Sign in with Google on the login page.
                  </p>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-mono cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={googleEnabled}
                  onChange={(e) => setGoogleEnabled(e.target.checked)}
                  className="rounded border-zinc-300 dark:border-zinc-700 accent-accent h-4 w-4 cursor-pointer"
                />
                <span>Enable</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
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
                <div className="relative">
                  <input
                    type={showGoogleSecret ? "text" : "password"}
                    value={googleClientSecret}
                    onChange={(e) => setGoogleClientSecret(e.target.value)}
                    placeholder={googleSecretConfigured ? "•••••••• (blank to keep)" : "Enter client secret"}
                    className={`${INPUT} pr-9`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowGoogleSecret((v) => !v)}
                    aria-label="Toggle Google secret visibility"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    {showGoogleSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                  Authorized Redirect URI
                </p>
                <p className="text-xs font-mono text-zinc-700 dark:text-zinc-300 truncate">
                  {googleCallback}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("google", googleCallback)}
                className="px-2 py-1 rounded border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-mono inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {copiedKey === "google" ? (
                  <>
                    <Check className="w-3 h-3 text-ok" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className={BTN_PRIMARY}>
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              <span>Save OAuth Settings</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
