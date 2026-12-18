"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserPlus, AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useBrand } from "@/components/providers/BrandingProvider";
import { CARD, LABEL, INPUT, BTN_PRIMARY, ALERT_ERR } from "@/lib/ui";

export default function RegisterPage() {
  const router = useRouter();
  const { fullName } = useBrand();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to register account");
      }

      const signInRes = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (signInRes?.error) {
        router.push("/login");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred");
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
              ~ / auth / register
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 mt-1">
              Create an account
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Start collaborating on infinite canvas boards
            </p>
          </div>

          {error && (
            <div className={`mb-4 ${ALERT_ERR}`}>
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="space-y-1.5">
              <label htmlFor="name" className={`block ${LABEL}`}>
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className={INPUT}
              />
            </div>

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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={INPUT}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="confirmPassword" className={`block ${LABEL}`}>
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
                <UserPlus className="w-3.5 h-3.5" />
              )}
              <span>Create Account</span>
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
            <span>Already have an account?</span>
            <Link
              href="/login"
              className="text-accent hover:text-accent-strong font-medium inline-flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Sign in</span>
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
