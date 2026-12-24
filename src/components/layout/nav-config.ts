import {
  BarChart3,
  Building2,
  ClipboardCheck,
  FileDiff,
  FileStack,
  LayoutDashboard,
  ScanSearch,
  Settings,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  keywords?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Operatività",
    items: [
      { href: "/dashboard", label: "Panoramica", icon: LayoutDashboard, keywords: "dashboard home kpi" },
      { href: "/compare", label: "Nuovo confronto", icon: FileDiff, keywords: "upload carica ordine conferma" },
      { href: "/comparisons", label: "Confronti", icon: FileStack, keywords: "storico history" },
      { href: "/review", label: "Revisione operatore", icon: ClipboardCheck, keywords: "coda queue approva" },
      { href: "/evidence", label: "Evidence Explorer", icon: ScanSearch, keywords: "evidenze documenti pdf" },
    ],
  },
  {
    label: "Analisi",
    items: [
      { href: "/suppliers", label: "Fornitori", icon: Building2, keywords: "supplier vendor" },
      { href: "/reports", label: "Report", icon: BarChart3, keywords: "export csv" },
    ],
  },
  {
    label: "Sistema",
    items: [
      { href: "/pilot", label: "Console Pilot", icon: ShieldCheck, keywords: "admin utenti audit" },
      { href: "/settings", label: "Impostazioni", icon: Settings, keywords: "backend configurazione" },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function getBreadcrumbs(pathname: string): { label: string; href?: string }[] {
  if (pathname.startsWith("/comparisons/")) {
    const id = pathname.split("/")[2] ?? "Dettaglio";
    return [{ label: "Confronti", href: "/comparisons" }, { label: id }];
  }
  const match = ALL_NAV_ITEMS.find((i) => i.href === pathname);
  return [{ label: match?.label ?? "Workspace" }];
}

export function isNavActive(pathname: string, href: string): boolean {
  return pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
}
