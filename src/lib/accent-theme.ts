export interface AccentTokenSet {
  accent: string;       // RGB triplet: "R G B"
  accentStrong: string; // RGB triplet: "R G B"
  accentInk: string;    // RGB triplet: "R G B"
}

export interface AccentPalette {
  label: string;
  value: string; // Canonical uppercase hex stored in DB & localStorage
  light: AccentTokenSet;
  dark: AccentTokenSet;
}

export const DEFAULT_ACCENT_COLOR = "#C2410C";

export const ACCENT_PALETTES: AccentPalette[] = [
  {
    label: "Burnt Orange",
    value: "#C2410C",
    light: { accent: "194 65 12", accentStrong: "154 52 18", accentInk: "255 255 255" },
    dark: { accent: "236 110 52", accentStrong: "248 140 90", accentInk: "20 19 18" },
  },
  {
    label: "Warm Amber",
    value: "#D97706",
    light: { accent: "180 83 9", accentStrong: "146 64 14", accentInk: "255 255 255" },
    dark: { accent: "245 158 11", accentStrong: "251 191 36", accentInk: "20 19 18" },
  },
  {
    label: "Forest Green",
    value: "#2F7D4F",
    light: { accent: "47 125 79", accentStrong: "37 100 63", accentInk: "255 255 255" },
    dark: { accent: "108 186 134", accentStrong: "134 209 158", accentInk: "20 19 18" },
  },
  {
    label: "Graphite",
    value: "#5A5750",
    light: { accent: "63 61 57", accentStrong: "31 30 28", accentInk: "255 255 255" },
    dark: { accent: "214 211 203", accentStrong: "236 234 228", accentInk: "20 19 18" },
  },
  {
    label: "Crimson",
    value: "#B93026",
    light: { accent: "185 48 38", accentStrong: "153 37 29", accentInk: "255 255 255" },
    dark: { accent: "236 104 90", accentStrong: "244 134 122", accentInk: "20 19 18" },
  },
  {
    label: "Copper",
    value: "#EC6E34",
    light: { accent: "194 84 32", accentStrong: "158 66 23", accentInk: "255 255 255" },
    dark: { accent: "242 132 76", accentStrong: "250 160 112", accentInk: "20 19 18" },
  },
];

function parseHexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function mixRgb(
  rgb: [number, number, number],
  target: [number, number, number],
  ratio: number
): [number, number, number] {
  return [
    clampByte(rgb[0] + (target[0] - rgb[0]) * ratio),
    clampByte(rgb[1] + (target[1] - rgb[1]) * ratio),
    clampByte(rgb[2] + (target[2] - rgb[2]) * ratio),
  ];
}

function getInkForRgb([r, g, b]: [number, number, number]): string {
  // Perceived luminance (ITU-R BT.709)
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.6 ? "20 19 18" : "255 255 255";
}

export function normalizeAccentHex(hex?: string | null): string {
  if (!hex || typeof hex !== "string") return DEFAULT_ACCENT_COLOR;
  const upper = hex.trim().toUpperCase();
  // Map legacy pre-Warm-Graphite indigo default to Burnt Orange only if needed?
  // No — honor any valid #RRGGBB hex explicitly chosen by the user.
  return /^#[0-9A-F]{6}$/.test(upper) ? upper : DEFAULT_ACCENT_COLOR;
}

export function resolveAccentTokens(
  hex: string | null | undefined,
  mode: "light" | "dark"
): AccentTokenSet {
  const normalized = normalizeAccentHex(hex);
  const preset = ACCENT_PALETTES.find(
    (p) => p.value.toUpperCase() === normalized
  );
  if (preset) {
    return mode === "dark" ? preset.dark : preset.light;
  }

  const rgb = parseHexToRgb(normalized);
  if (!rgb) {
    return mode === "dark"
      ? ACCENT_PALETTES[0].dark
      : ACCENT_PALETTES[0].light;
  }

  if (mode === "dark") {
    const lifted = mixRgb(rgb, [255, 255, 255], 0.2);
    const strong = mixRgb(lifted, [255, 255, 255], 0.22);
    return {
      accent: `${lifted[0]} ${lifted[1]} ${lifted[2]}`,
      accentStrong: `${strong[0]} ${strong[1]} ${strong[2]}`,
      accentInk: getInkForRgb(lifted),
    };
  }

  const strong = mixRgb(rgb, [0, 0, 0], 0.2);
  return {
    accent: `${rgb[0]} ${rgb[1]} ${rgb[2]}`,
    accentStrong: `${strong[0]} ${strong[1]} ${strong[2]}`,
    accentInk: getInkForRgb(rgb),
  };
}

export function applyAccentToDocument(
  hex: string | null | undefined,
  mode: "light" | "dark"
) {
  if (typeof document === "undefined") return;
  const tokens = resolveAccentTokens(hex, mode);
  const root = document.documentElement;
  root.style.setProperty("--accent", tokens.accent);
  root.style.setProperty("--accent-strong", tokens.accentStrong);
  root.style.setProperty("--accent-ink", tokens.accentInk);
}
