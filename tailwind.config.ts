import type { Config } from "tailwindcss";
import palette from "tailwindcss/colors";

const withVar = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const warmZinc = {
  50: "#F8F7F4",
  100: "#EFEEEA",
  200: "#E1DFD9",
  300: "#CBC8C0",
  400: "#A09C93",
  500: "#78746C",
  600: "#5A5750",
  700: "#3F3D39",
  800: "#2B2A27",
  900: "#1F1E1C",
  950: "#141312",
};

const dynamicAccent = {
  50: withVar("--accent"),
  100: withVar("--accent"),
  200: withVar("--accent"),
  300: withVar("--accent"),
  400: withVar("--accent"),
  500: withVar("--accent"),
  600: withVar("--accent"),
  700: withVar("--accent-strong"),
  800: withVar("--accent-strong"),
  900: withVar("--accent-strong"),
  950: withVar("--accent-strong"),
};

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "IBM Plex Sans", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "IBM Plex Mono", "ui-monospace", "monospace"],
      },
      colors: {
        // Collapse decorative hues onto the dynamic user-selected accent token.
        cyan: dynamicAccent,
        sky: dynamicAccent,
        teal: dynamicAccent,
        indigo: dynamicAccent,
        violet: dynamicAccent,
        purple: dynamicAccent,
        fuchsia: dynamicAccent,
        pink: dynamicAccent,
        blue: dynamicAccent,
        emerald: palette.green,
        // Warm graphite neutrals on both zinc and slate (for seamless migration)
        zinc: warmZinc,
        slate: warmZinc,
        accent: {
          DEFAULT: withVar("--accent"),
          strong: withVar("--accent-strong"),
          ink: withVar("--accent-ink"),
        },
        ok: withVar("--ok"),
        bad: withVar("--bad"),
        warn: withVar("--warn"),
      },
      borderRadius: {
        sm: "2px",
        DEFAULT: "3px",
        md: "3px",
        lg: "4px",
        xl: "4px",
        "2xl": "5px",
        "3xl": "6px",
      },
      boxShadow: {
        sm: "none",
        DEFAULT: "none",
        md: "0 1px 0 rgb(0 0 0 / 0.04)",
        lg: "0 12px 32px -16px rgb(0 0 0 / 0.35)",
        xl: "0 12px 32px -16px rgb(0 0 0 / 0.35)",
        "2xl": "0 16px 40px -18px rgb(0 0 0 / 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
