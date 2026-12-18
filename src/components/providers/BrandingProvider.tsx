"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { BrandConfig } from "@/lib/brand";

const FALLBACK_BRAND: BrandConfig = {
  brandName: "boards",
  brandSubtitle: "by anace.dev",
  brandTagline: "Self-hosted engineering canvas workspace",
};

interface BrandingContextValue {
  brand: BrandConfig;
  setBrand: (next: BrandConfig) => void;
  fullName: string;
}

const BrandingContext = createContext<BrandingContextValue>({
  brand: FALLBACK_BRAND,
  setBrand: () => {},
  fullName: "boards_ by anace.dev",
});

export function BrandingProvider({
  initialBrand,
  children,
}: {
  initialBrand?: BrandConfig;
  children: React.ReactNode;
}) {
  const [brand, setBrandState] = useState<BrandConfig>(initialBrand || FALLBACK_BRAND);

  const setBrand = useCallback((next: BrandConfig) => {
    setBrandState({
      brandName: next.brandName?.trim() || FALLBACK_BRAND.brandName,
      brandSubtitle: next.brandSubtitle ?? "",
      brandTagline: next.brandTagline?.trim() || FALLBACK_BRAND.brandTagline,
    });
  }, []);

  // Refresh live brand from /api/brand on client mount (covers statically generated routes like /login)
  useEffect(() => {
    fetch("/api/brand")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.brandName) {
          setBrand(data);
        }
      })
      .catch(() => {});
  }, [setBrand]);

  const fullName = brand.brandSubtitle?.trim()
    ? `${brand.brandName}_ ${brand.brandSubtitle.trim()}`
    : `${brand.brandName}_`;

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = fullName;
    }
  }, [fullName]);

  return (
    <BrandingContext.Provider value={{ brand, setBrand, fullName }}>
      {children}
    </BrandingContext.Provider>
  );
}

export function useBrand() {
  return useContext(BrandingContext);
}
