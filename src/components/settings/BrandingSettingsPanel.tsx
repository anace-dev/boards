"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, Check, AlertCircle, Loader2, RotateCcw } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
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

export function BrandingSettingsPanel() {
  const { brand, setBrand } = useBrand();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [brandName, setBrandName] = useState(brand.brandName);
  const [brandSubtitle, setBrandSubtitle] = useState(brand.brandSubtitle);
  const [brandTagline, setBrandTagline] = useState(brand.brandTagline);

  useEffect(() => {
    setLoading(true);
    fetch("/api/system/settings")
      .then((res) => res.json())
      .then((data) => {
        setBrandName(data.brandName || "boards");
        setBrandSubtitle(data.brandSubtitle ?? "by anace.dev");
        setBrandTagline(data.brandTagline || "Self-hosted engineering canvas workspace");
      })
      .catch((err) => {
        console.error("Failed to load branding settings:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);

    try {
      const res = await fetch("/api/system/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: brandName.trim() || "boards",
          brandSubtitle: brandSubtitle.trim(),
          brandTagline: brandTagline.trim() || "Self-hosted engineering canvas workspace",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save branding settings");
      }

      setBrand({
        brandName: data.brandName,
        brandSubtitle: data.brandSubtitle,
        brandTagline: data.brandTagline,
      });

      setMsg({
        type: "success",
        text: "Branding updated! The new wordmark is live across the platform.",
      });
    } catch (err: any) {
      setMsg({ type: "error", text: err?.message || "Failed to save branding" });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setBrandName("boards");
    setBrandSubtitle("by anace.dev");
    setBrandTagline("Self-hosted engineering canvas workspace");
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <p className="text-[11px] font-mono text-zinc-500">~ / settings / branding</p>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2 mt-1">
          <Sparkles className="w-5 h-5 text-accent" />
          <span>Platform Branding</span>
        </h2>
        <p className="text-xs text-zinc-500 mt-1">
          Customize the wordmark, attribution suffix, and tagline displayed across headers, login, setup, and footers.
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
          <span>Loading branding settings...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-5">
          {/* Live Preview */}
          <div className={`p-5 space-y-3 ${CARD}`}>
            <div className="flex items-center justify-between">
              <span className={LABEL}>Live Header Preview</span>
              <span className="text-[10px] font-mono text-zinc-400">header / title</span>
            </div>
            <div className="h-12 px-4 rounded border border-zinc-200 dark:border-zinc-800 bg-[#F4F3EF] dark:bg-[#141312] flex items-center justify-between">
              <BrandLogo
                nameOverride={brandName.trim() || "boards"}
                subtitleOverride={brandSubtitle}
              />
              <span className="text-[11px] font-mono text-zinc-500 truncate max-w-[240px]">
                {brandTagline.trim() || "Self-hosted engineering canvas workspace"}
              </span>
            </div>
          </div>

          {/* Fields */}
          <div className={`p-5 space-y-4 ${CARD}`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={`block ${LABEL}`}>Brand Wordmark</label>
                <input
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="boards"
                  className={INPUT}
                />
                <p className="text-[11px] text-zinc-500">
                  Rendered in monospace with the accent underscore (<span className="font-mono">{brandName || "boards"}_</span>).
                </p>
              </div>

              <div className="space-y-1.5">
                <label className={`block ${LABEL}`}>Subtitle / Attribution (Optional)</label>
                <input
                  type="text"
                  value={brandSubtitle}
                  onChange={(e) => setBrandSubtitle(e.target.value)}
                  placeholder="by anace.dev"
                  className={INPUT}
                />
                <p className="text-[11px] text-zinc-500">
                  Shown softly beside the wordmark. Leave blank to hide.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={`block ${LABEL}`}>Platform Tagline</label>
              <input
                type="text"
                value={brandTagline}
                onChange={(e) => setBrandTagline(e.target.value)}
                placeholder="Self-hosted engineering canvas workspace"
                className={INPUT}
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={handleResetDefaults}
                className={BTN_GHOST}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>

              <button type="submit" disabled={saving} className={BTN_PRIMARY}>
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>Save Branding</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
