import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { BrandingProvider } from "@/components/providers/BrandingProvider";
import { getBrandConfig, formatBrandTitle } from "@/lib/brand";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrandConfig();
  return {
    title: formatBrandTitle(brand),
    description: brand.brandTagline,
  };
}

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('app_theme');
    var theme = stored || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);

    var accent = (localStorage.getItem('app_accent') || '').toUpperCase();
    var map = {
      '#C2410C': isDark ? ['236 110 52','248 140 90','20 19 18'] : ['194 65 12','154 52 18','255 255 255'],
      '#D97706': isDark ? ['245 158 11','251 191 36','20 19 18'] : ['180 83 9','146 64 14','255 255 255'],
      '#2F7D4F': isDark ? ['108 186 134','134 209 158','20 19 18'] : ['47 125 79','37 100 63','255 255 255'],
      '#5A5750': isDark ? ['214 211 203','236 234 228','20 19 18'] : ['63 61 57','31 30 28','255 255 255'],
      '#B93026': isDark ? ['236 104 90','244 134 122','20 19 18'] : ['185 48 38','153 37 29','255 255 255'],
      '#EC6E34': isDark ? ['242 132 76','250 160 112','20 19 18'] : ['194 84 32','158 66 23','255 255 255']
    };
    if (map[accent]) {
      document.documentElement.style.setProperty('--accent', map[accent][0]);
      document.documentElement.style.setProperty('--accent-strong', map[accent][1]);
      document.documentElement.style.setProperty('--accent-ink', map[accent][2]);
    }
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const brand = await getBrandConfig();

  return (
    <html
      lang="en"
      className={`${plexSans.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased bg-[#F4F3EF] dark:bg-[#141312] text-zinc-900 dark:text-zinc-100">
        <SessionProvider>
          <ThemeProvider>
            <BrandingProvider initialBrand={brand}>{children}</BrandingProvider>
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
