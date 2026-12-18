"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  DEFAULT_ACCENT_COLOR,
  normalizeAccentHex,
  applyAccentToDocument,
} from "@/lib/accent-theme";

export type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (next: Theme) => void;
  toggleTheme: () => void;
  accentColor: string;
  setAccentColor: (hex: string, persistLocal?: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
  accentColor: DEFAULT_ACCENT_COLOR,
  setAccentColor: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [theme, setThemeState] = useState<Theme>("dark");
  const [accentColor, setAccentColorState] = useState<string>(DEFAULT_ACCENT_COLOR);

  // Initialize theme + cached accent color on mount
  useEffect(() => {
    let initialTheme: Theme = "dark";
    let initialAccent: string = DEFAULT_ACCENT_COLOR;
    try {
      const storedTheme = localStorage.getItem("app_theme") as Theme | null;
      initialTheme =
        storedTheme === "light" || storedTheme === "dark"
          ? storedTheme
          : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";

      const storedAccent = localStorage.getItem("app_accent");
      if (storedAccent) {
        initialAccent = normalizeAccentHex(storedAccent);
      }
    } catch {
      initialTheme = "dark";
    }

    setThemeState(initialTheme);
    setAccentColorState(initialAccent);
    document.documentElement.classList.toggle("dark", initialTheme === "dark");
    applyAccentToDocument(initialAccent, initialTheme);
  }, []);

  // Sync accent color from authenticated user's profile session
  useEffect(() => {
    const sessionAccent = (session?.user as any)?.accentColor as string | undefined;
    if (!sessionAccent) return;
    const normalized = normalizeAccentHex(sessionAccent);
    setAccentColorState(normalized);
    try {
      localStorage.setItem("app_accent", normalized);
    } catch {
      // ignore storage errors
    }
    applyAccentToDocument(normalized, theme);
  }, [session?.user, theme]);

  // Re-apply accent tokens whenever theme or accentColor changes
  useEffect(() => {
    applyAccentToDocument(accentColor, theme);
  }, [accentColor, theme]);

  const setTheme = useCallback(
    (next: Theme) => {
      setThemeState(next);
      try {
        localStorage.setItem("app_theme", next);
      } catch {
        // ignore storage errors
      }
      document.documentElement.classList.toggle("dark", next === "dark");
      applyAccentToDocument(accentColor, next);
    },
    [accentColor]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const setAccentColor = useCallback(
    (hex: string, persistLocal = true) => {
      const normalized = normalizeAccentHex(hex);
      setAccentColorState(normalized);
      if (persistLocal) {
        try {
          localStorage.setItem("app_accent", normalized);
        } catch {
          // ignore storage errors
        }
      }
      applyAccentToDocument(normalized, theme);
    },
    [theme]
  );

  return (
    <ThemeContext.Provider
      value={{ theme, setTheme, toggleTheme, accentColor, setAccentColor }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
