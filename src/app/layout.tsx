import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppProvider } from "@/lib/state/app-context";
import { ThemeProvider, THEME_INIT_SCRIPT } from "@/components/theme/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Revora AI — Riconciliazione ordini e conferme fornitori",
    template: "%s · Revora AI",
  },
  description:
    "Revora AI confronta ordini di acquisto e conferme d'ordine dei fornitori, evidenzia differenze di prezzo, quantità e consegna con evidenza documentale e revisione umana.",
  applicationName: "Revora AI",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f6f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0d" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="it"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} bg-[var(--color-canvas)]`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-[var(--color-canvas)] font-sans text-[var(--color-ink-primary)] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--color-brand-solid)] focus:px-3.5 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Vai al contenuto principale
        </a>
        <ThemeProvider>
          <TooltipProvider>
            <AppProvider>{children}</AppProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
