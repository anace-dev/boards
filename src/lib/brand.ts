import { db } from "./db";

export interface BrandConfig {
  brandName: string;
  brandSubtitle: string;
  brandTagline: string;
}

export const DEFAULT_BRAND: BrandConfig = {
  brandName: "boards",
  brandSubtitle: "by anace.dev",
  brandTagline: "Self-hosted engineering canvas workspace",
};

export function formatBrandTitle(brand: BrandConfig): string {
  const base = `${brand.brandName || DEFAULT_BRAND.brandName}_`;
  return brand.brandSubtitle?.trim() ? `${base} ${brand.brandSubtitle.trim()}` : base;
}

export async function getBrandConfig(): Promise<BrandConfig> {
  try {
    const setting = await db.systemSetting.findUnique({
      where: { id: "global" },
      select: {
        brandName: true,
        brandSubtitle: true,
        brandTagline: true,
      },
    });

    if (!setting) {
      return DEFAULT_BRAND;
    }

    return {
      brandName: setting.brandName?.trim() || DEFAULT_BRAND.brandName,
      brandSubtitle: setting.brandSubtitle ?? DEFAULT_BRAND.brandSubtitle,
      brandTagline: setting.brandTagline?.trim() || DEFAULT_BRAND.brandTagline,
    };
  } catch {
    return DEFAULT_BRAND;
  }
}
