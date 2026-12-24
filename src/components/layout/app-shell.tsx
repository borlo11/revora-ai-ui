"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Building2,
  ChevronRight,
  FileDiff,
  FileStack,
  FlaskConical,
  Globe,
  LayoutDashboard,
  Menu,
  PlayCircle,
  Search,
  Server,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import { ProcurementMark } from "@/components/brand/procurement-mark";
import { PilotAuthGate } from "@/components/pilot/pilot-auth-gate";
import { DemoDataPill } from "@/components/status/demo-data-notice";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useApp } from "@/lib/state/app-context";
import { cn } from "@/lib/utils";

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Panoramica", icon: LayoutDashboard },
  { href: "/compare", label: "Nuovo confronto", icon: FileDiff },
  { href: "/comparisons", label: "Confronti", icon: FileStack },
  { href: "/suppliers", label: "Fornitori", icon: Building2 },
  { href: "/reports", label: "Report", icon: BarChart3 },
  { href: "/pilot", label: "Console Pilot", icon: ShieldCheck },
  { href: "/settings", label: "Impostazioni", icon: Settings },
];

function getBreadcrumbs(pathname: string): { label: string; href?: string }[] {
  if (pathname === "/dashboard") return [{ label: "Panoramica" }];
  if (pathname === "/compare") return [{ label: "Nuovo confronto" }];
  if (pathname === "/comparisons") return [{ label: "Confronti" }];
  if (pathname.startsWith("/comparisons/")) {
    const id = pathname.split("/")[2] ?? "Dettaglio";
    return [{ label: "Confronti", href: "/comparisons" }, { label: id }];
  }
  if (pathname === "/suppliers") return [{ label: "Fornitori" }];
  if (pathname === "/reports") return [{ label: "Report" }];
  if (pathname === "/pilot") return [{ label: "Console Pilot" }];
  if (pathname === "/settings") return [{ label: "Impostazioni" }];
  return [{ label: "Workspace" }];
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { mode, setMode } = useApp();

  return (
    <div className="flex h-full flex-col justify-between bg-[var(--color-surface)]">
      <div>
        <div className="flex h-14 items-center gap-2.5 border-b border-[var(--color-border-subtle)] px-4">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center gap-2.5 text-[var(--color-ink-primary)]"
          >
            <ProcurementMark size={26} />
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-[-0.02em]">Procurement AI</div>
              <div className="text-[10px] font-medium text-[var(--color-ink-muted)]">
                Controllo conferme v0.3.1
              </div>
            </div>
          </Link>
        </div>

        <nav aria-label="Menu applicazione" className="space-y-1 p-3">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--color-brand-soft)] text-[var(--color-brand)]"
                    : "text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink-primary)]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[var(--color-border-subtle)] p-3">
        {/* Explicit Mode Switcher */}
        <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-canvas)] p-2.5">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-ink-secondary)]">
            Modalità operativa
          </p>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-[var(--color-surface-subtle)] p-1">
            <button
              type="button"
              data-testid="sidebar-mode-demo"
              onClick={() => setMode("demo")}
              className={cn(
                "flex items-center justify-center gap-1 rounded-md px-1.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer",
                mode === "demo"
                  ? "bg-[var(--color-surface)] text-[var(--color-ink-primary)] shadow-xs"
                  : "text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]"
              )}
            >
              <FlaskConical className="h-3 w-3 text-[var(--color-warning)]" aria-hidden="true" />
              Demo
            </button>
            <button
              type="button"
              data-testid="sidebar-mode-live"
              onClick={() => setMode("live")}
              className={cn(
                "flex items-center justify-center gap-1 rounded-md px-1.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer",
                mode === "live"
                  ? "bg-[var(--color-surface)] text-[var(--color-ink-primary)] shadow-xs"
                  : "text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]"
              )}
            >
              <Server className="h-3 w-3 text-[var(--color-brand)]" aria-hidden="true" />
              Live
            </button>
            <button
              type="button"
              data-testid="sidebar-mode-pilot"
              onClick={() => setMode("pilot")}
              className={cn(
                "flex items-center justify-center gap-1 rounded-md px-1.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer",
                mode === "pilot"
                  ? "bg-[var(--color-surface)] text-[var(--color-ink-primary)] shadow-xs"
                  : "text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]"
              )}
            >
              <ShieldCheck className="h-3 w-3 text-[var(--color-success)]" aria-hidden="true" />
              Pilot
            </button>
          </div>
        </div>

        <div className="space-y-0.5 text-xs">
          <Link
            href="/demo"
            onClick={onNavigate}
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink-primary)]"
          >
            <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Demo guidata</span>
          </Link>
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink-primary)]"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Landing prodotto</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    mode,
    isBackendMode,
    authState,
    authUser,
    backendHealth,
    refreshBackendHealth,
    activeComparisons,
    globalSearchQuery,
    setGlobalSearchQuery,
  } = useApp();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const breadcrumbs = useMemo(() => getBreadcrumbs(pathname), [pathname]);

  const quickMatches = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    if (!q) return [];
    return activeComparisons
      .filter((rec) => {
        const d = rec.data;
        return (
          (d.purchase_order_number ?? "").toLowerCase().includes(q) ||
          (d.confirmation_number ?? "").toLowerCase().includes(q) ||
          (d.supplier_name ?? "").toLowerCase().includes(q) ||
          d.comparison_id.toLowerCase().includes(q) ||
          d.lines.some((l) => (l.sku ?? "").toLowerCase().includes(q))
        );
      })
      .slice(0, 5);
  }, [activeComparisons, globalSearchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearchQuery.trim();
    setSearchOpen(false);
    router.push(q ? `/comparisons?q=${encodeURIComponent(q)}` : "/comparisons");
  };

  return (
    <div className="min-h-dvh flex bg-[var(--color-canvas)]">
      {/* Desktop compact sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 lg:flex-col lg:border-r lg:border-[var(--color-border-default)]">
        <SidebarContent />
      </aside>

      {/* Mobile navigation drawer */}
      <Sheet open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
        <SheetContent
          side="left"
          title="Navigazione"
          description="Sezioni operative Procurement AI"
          className="p-0"
        >
          <SidebarContent onNavigate={() => setMobileDrawerOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[var(--color-border-default)] bg-[var(--color-surface)]/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Apri menu di navigazione"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border-default)] text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-subtle)] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs">
              <Link
                href="/dashboard"
                className="hidden shrink-0 font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)] xl:inline"
              >
                Procurement AI
              </Link>
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.label}>
                  <ChevronRight
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 text-[var(--color-ink-muted)]",
                      idx === 0 && "hidden xl:inline"
                    )}
                    aria-hidden="true"
                  />
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="shrink-0 whitespace-nowrap font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="truncate whitespace-nowrap font-semibold text-[var(--color-ink-primary)]">
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Functional Search */}
            <div className="relative hidden lg:block">
              <form onSubmit={handleSearchSubmit}>
                <label htmlFor="topbar-search" className="sr-only">
                  Cerca ordine, conferma, fornitore o codice articolo
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-ink-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="topbar-search"
                    type="search"
                    value={globalSearchQuery}
                    onFocus={() => setSearchOpen(true)}
                    onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
                    onChange={(e) => {
                      setGlobalSearchQuery(e.target.value);
                      setSearchOpen(true);
                    }}
                    placeholder="Cerca PO, fornitore, SKU..."
                    className="h-8 w-52 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-canvas)] pl-8 pr-3 text-xs text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] transition-all focus:w-64 focus:border-[var(--color-brand)] focus:bg-[var(--color-surface)] focus:outline-none"
                  />
                </div>
              </form>

              {searchOpen && globalSearchQuery.trim().length > 0 ? (
                <div className="absolute right-0 top-10 z-40 w-80 rounded-xl border border-[var(--color-border-default)] bg-[var(--color-surface)] p-1.5 shadow-lg">
                  {quickMatches.length === 0 ? (
                    <p className="px-3 py-2.5 text-xs text-[var(--color-ink-secondary)]">
                      Nessun confronto trovato per &ldquo;{globalSearchQuery}&rdquo;.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[var(--color-border-subtle)]">
                      {quickMatches.map((item) => (
                        <li key={item.data.comparison_id}>
                          <Link
                            href={`/comparisons/${item.data.comparison_id}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs hover:bg-[var(--color-surface-subtle)]"
                          >
                            <div className="min-w-0">
                              <div className="font-mono font-semibold text-[var(--color-ink-primary)]">
                                {item.data.purchase_order_number} / {item.data.confirmation_number}
                              </div>
                              <div className="truncate text-[11px] text-[var(--color-ink-secondary)]">
                                {item.data.supplier_name}
                              </div>
                            </div>
                            <span className="shrink-0 font-mono text-[11px] text-[var(--color-brand)]">
                              Apri
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </div>

            {/* Backend Connection Status */}
            <button
              type="button"
              onClick={() => void refreshBackendHealth()}
              title={`Stato backend locale (${backendHealth.url}). Clicca per riverificare.`}
              data-testid="topbar-backend-status"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] px-2.5 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:bg-[var(--color-surface-subtle)] cursor-pointer whitespace-nowrap"
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  backendHealth.state === "online"
                    ? "bg-[var(--color-success)]"
                    : backendHealth.state === "checking"
                      ? "bg-[var(--color-warning)] animate-pulse"
                      : "bg-[var(--color-danger)]"
                )}
                aria-hidden="true"
              />
              <span className="sm:hidden text-[11px]">
                {backendHealth.state === "online"
                  ? "Online"
                  : backendHealth.state === "checking"
                    ? "..."
                    : "Offline"}
              </span>
              <span className="hidden sm:inline">
                {backendHealth.state === "online"
                  ? "Backend online"
                  : backendHealth.state === "checking"
                    ? "Verifica..."
                    : "Backend offline"}
              </span>
            </button>

            {/* Demo / Live / Pilot Mode Indicator */}
            {mode === "demo" ? (
              <DemoDataPill className="hidden sm:inline-flex" />
            ) : mode === "pilot" ? (
              <span
                data-testid="pilot-mode-pill"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-success-fg)] whitespace-nowrap"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Modalità Pilot
              </span>
            ) : (
              <span
                data-testid="live-mode-pill"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--color-brand-border)] bg-[var(--color-brand-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-brand)] whitespace-nowrap"
              >
                <Server className="h-3.5 w-3.5" aria-hidden="true" />
                Live Locale
              </span>
            )}

            {/* Local Demo / Authenticated Operator Profile */}
            <Link
              href={mode === "pilot" ? "/pilot" : "/settings"}
              className="flex h-8 items-center gap-2 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-canvas)] px-2.5 text-xs text-[var(--color-ink-primary)] hover:bg-[var(--color-surface-subtle)]"
              title={
                mode === "demo"
                  ? "Profilo locale dimostrativo (nessuna autenticazione)"
                  : authUser
                    ? `Utente locale autenticato: ${authUser.username} (${authUser.role})`
                    : "Profilo locale"
              }
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-ink-primary)] text-white">
                <User className="h-3 w-3" aria-hidden="true" />
              </span>
              <span className="hidden xl:inline font-medium">
                {mode === "demo"
                  ? "Operatore Demo"
                  : authUser
                    ? `${authUser.username} (${authUser.role})`
                    : "Profilo locale"}
              </span>
            </Link>
          </div>
        </header>

        {/* Main scrollable page body */}
        <main id="main-content" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1440px]">
            {isBackendMode &&
            backendHealth.state === "online" &&
            authState === "unauthenticated" &&
            pathname !== "/settings" ? (
              <PilotAuthGate />
            ) : (
              children
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
