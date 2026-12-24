import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { AppProvider } from "@/lib/state/app-context";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Procurement AI — Controllo conferme d'ordine fornitori",
    template: "%s · Procurement AI",
  },
  description:
    "Confronta automaticamente gli ordini di acquisto con le conferme ricevute dai fornitori. Individua differenze di prezzo, quantità e consegna prima che diventino problemi operativi.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-dvh bg-[var(--color-canvas)] text-[var(--color-ink-primary)] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--color-brand)] focus:px-3.5 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Vai al contenuto principale
        </a>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
