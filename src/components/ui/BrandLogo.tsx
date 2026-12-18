"use client";

import React from "react";
import { useBrand } from "@/components/providers/BrandingProvider";

interface BrandLogoProps {
  className?: string;
  showSubtitle?: boolean;
  nameOverride?: string;
  subtitleOverride?: string;
}

export function BrandLogo({
  className = "",
  showSubtitle = true,
  nameOverride,
  subtitleOverride,
}: BrandLogoProps) {
  const { brand } = useBrand();
  const name = (nameOverride !== undefined ? nameOverride : brand.brandName) || "boards";
  const subtitle = subtitleOverride !== undefined ? subtitleOverride : brand.brandSubtitle;

  return (
    <span
      className={`font-mono text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 select-none inline-flex items-baseline ${className}`}
    >
      <span>{name}</span>
      <span className="text-accent font-bold">_</span>
      {showSubtitle && subtitle?.trim() && (
        <span className="ml-1.5 text-[11px] font-normal text-zinc-500 dark:text-zinc-400 tracking-normal">
          {subtitle.trim()}
        </span>
      )}
    </span>
  );
}
