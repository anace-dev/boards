"use client";

import React, { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogIn, AlertCircle, ArrowRight, Loader2, Shield, Github } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useBrand } from "@/components/providers/BrandingProvider";
import { CARD, LABEL, INPUT, BTN_PRIMARY, BTN_GHOST, ALERT_ERR } from "@/lib/ui";

export default function LoginPage() {
  const router = useRouter();
  const { brand, fullName } = useBrand();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"github" | "google" | null>(null);
  const [githubEnabled, setGithubEnabled] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);

  useEffect(() => {
    fetch("/api/setup/status")
      .then((res) => res.json())
      .then((data) => {
        if (data?.needsSetup && !data?.hasAdmin) {
          router.replace("/setup");
        } else if (data?.needsSetup) {
          setNeedsSetup(true);
        }
      })
      .catch(() => {});

    fetch("/api/auth/providers-status")
      .then((res) => res.json())
      .then((data) => {
        setGithubEnabled(Boolean(data?.github));
        setGoogleEnabled(Boolean(data?.google));
      })
      .catch(() => {});
  }, [router]);

  const handleOAuthSignIn = async (provider: "github" | "google") => {
    setOauthLoading(provider);
    setError(null);
    try {
      await signIn(provider, { callbackUrl: "/" });
    } catch (err: any) {
      setError(err?.message || `Failed to start ${provider} sign in`);
      setOauthLoading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError("Invalid email or password");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EF] dark:bg-[#141312] text-zinc-900 dark:text-zinc-100">
      {/* Minimal 48px Header */}
      <header className="h-12 border-b border-zinc-200 dark:border-zinc-800 px-4 flex items-center justify-between">
        <BrandLogo />
        <ThemeToggle />
      </header>

      {/* Main Centered Form */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className={`w-full max-w-sm p-6 sm:p-7 ${CARD}`}>
          <div className="mb-6 pb-4 border-b border-zinc-200 dark:border-zinc-800">
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              ~ / auth / sign-in
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 mt-1">
              Sign in to {fullName}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              {brand.brandTagline}
            </p>
          </div>

          {needsSetup && (
            <div className="mb-4 p-3 rounded border border-accent/40 bg-accent/10 text-xs flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-zinc-900 dark:text-zinc-100">
                <Shield className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>First-run setup pending</span>
              </span>
              <Link
                href="/setup"
                className="font-mono font-semibold text-accent hover:underline shrink-0"
              >
                Open Setup →
              </Link>
            </div>
          )}

          {error && (
            <div className={`mb-4 ${ALERT_ERR}`}>
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {(githubEnabled || googleEnabled) && (
            <div className="mb-5 space-y-2">
              {githubEnabled && (
                <button
                  type="button"
                  onClick={() => handleOAuthSignIn("github")}
                  disabled={oauthLoading !== null || loading}
                  className={`w-full h-9 ${BTN_GHOST} border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/60`}
                >
                  {oauthLoading === "github" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Github className="w-4 h-4" />
                  )}
                  <span>Continue with GitHub</span>
                </button>
              )}

              {googleEnabled && (
                <button
                  type="button"
                  onClick={() => handleOAuthSignIn("google")}
                  disabled={oauthLoading !== null || loading}
                  className={`w-full h-9 ${BTN_GHOST} border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/60`}
                >
                  {oauthLoading === "google" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.24-.92 2.29-1.97 2.99v2.48h3.19c1.86-1.72 2.69-4.25 2.69-7.24 0-.39-.04-.78-.1-1.15z"
                      />
                      <path
                        fill="currentColor"
                        d="M12.17 22c2.66 0 4.89-.88 6.52-2.38l-3.19-2.48c-.88.59-2.01.94-3.33.94-2.56 0-4.73-1.73-5.51-4.05H3.37v2.55C5 19.81 8.33 22 12.17 22z"
                      />
                      <path
                        fill="currentColor"
                        d="M6.66 14.03a5.98 5.98 0 0 1 0-4.06V7.42H3.37a9.99 9.99 0 0 0 0 9.16l3.29-2.55z"
                      />
                      <path
                        fill="currentColor"
                        d="M12.17 5.92c1.45 0 2.75.5 3.77 1.48l2.83-2.83C17.05 2.97 14.82 2 12.17 2 8.33 2 5 4.19 3.37 7.42l3.29 2.55c.78-2.32 2.95-4.05 5.51-4.05z"
                      />
                    </svg>
                  )}
                  <span>Continue with Google</span>
                </button>
              )}

              <div className="relative pt-2 pb-1 flex items-center">
                <div className="flex-1 border-t border-zinc-200 dark:border-zinc-800" />
                <span className="px-2.5 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                  or email
                </span>
                <div className="flex-1 border-t border-zinc-200 dark:border-zinc-800" />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className={`block ${LABEL}`}>
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className={INPUT}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className={`block ${LABEL}`}>
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={INPUT}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full h-9 mt-2 ${BTN_PRIMARY}`}
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LogIn className="w-3.5 h-3.5" />
              )}
              <span>Sign In</span>
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
            <span>New here?</span>
            <Link
              href="/register"
              className="text-accent hover:text-accent-strong font-medium inline-flex items-center gap-1 transition-colors"
            >
              <span>Create account</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </main>

      {/* Minimal 40px Footer */}
      <footer className="h-10 border-t border-zinc-200 dark:border-zinc-800 px-4 flex items-center justify-between text-xs text-zinc-500 font-mono">
        <span>{fullName}</span>
        <span>self-hosted</span>
      </footer>
    </div>
  );
}
