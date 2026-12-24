import type { SupportedLocale } from "@/lib/types/domain";

/**
 * Lightweight i18n dictionary structure.
 * Italian ("it") is the active primary language; English ("en") keys are
 * scaffolded so future full translation requires zero component refactoring.
 */
export interface TranslationDictionary {
  appName: string;
  nav: {
    dashboard: string;
    compare: string;
    comparisons: string;
    suppliers: string;
    reports: string;
    settings: string;
    demoGuide: string;
    landing: string;
  };
  modes: {
    demoLabel: string;
    liveLabel: string;
    syntheticNotice: string;
    backendOnline: string;
    backendOffline: string;
    backendChecking: string;
  };
  actions: {
    newComparison: string;
    exportExcel: string;
    tryDemo: string;
    howItWorks: string;
    retryConnection: string;
    switchToDemo: string;
    switchToLive: string;
  };
}

export const DICTIONARIES: Record<SupportedLocale, TranslationDictionary> = {
  it: {
    appName: "Procurement AI",
    nav: {
      dashboard: "Panoramica",
      compare: "Nuovo confronto",
      comparisons: "Confronti",
      suppliers: "Fornitori",
      reports: "Report",
      settings: "Impostazioni",
      demoGuide: "Demo guidata",
      landing: "Sito prodotto",
    },
    modes: {
      demoLabel: "Modalità Demo",
      liveLabel: "Live Locale",
      syntheticNotice: "Dati dimostrativi",
      backendOnline: "Backend connesso",
      backendOffline: "Backend offline",
      backendChecking: "Verifica backend...",
    },
    actions: {
      newComparison: "Nuovo confronto",
      exportExcel: "Esporta Excel",
      tryDemo: "Prova la demo",
      howItWorks: "Guarda come funziona",
      retryConnection: "Riprova connessione",
      switchToDemo: "Attiva Modalità Demo",
      switchToLive: "Passa a Live Locale",
    },
  },
  en: {
    appName: "Procurement AI",
    nav: {
      dashboard: "Overview",
      compare: "New comparison",
      comparisons: "Comparisons",
      suppliers: "Suppliers",
      reports: "Reports",
      settings: "Settings",
      demoGuide: "Guided demo",
      landing: "Product site",
    },
    modes: {
      demoLabel: "Demo Mode",
      liveLabel: "Live Local",
      syntheticNotice: "Demonstration data",
      backendOnline: "Backend connected",
      backendOffline: "Backend offline",
      backendChecking: "Checking backend...",
    },
    actions: {
      newComparison: "New comparison",
      exportExcel: "Export Excel",
      tryDemo: "Try the demo",
      howItWorks: "See how it works",
      retryConnection: "Retry connection",
      switchToDemo: "Enable Demo Mode",
      switchToLive: "Switch to Live Local",
    },
  },
};

export function getDictionary(locale: SupportedLocale = "it"): TranslationDictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.it;
}
