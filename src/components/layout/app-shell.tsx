"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  FlaskConical,
  Globe,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  Search,
  Server,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { RevoraLogo, RevoraMark } from "@/components/brand/procurement-mark";
import { CommandPalette } from "@/components/layout/command-palette";
import { getBreadcrumbs, isNavActive, NAV_GROUPS } from "@/components/layout/nav-config";
import { PilotAuthGate } from "@/components/pilot/pilot-auth-gate";
import { DemoDataPill } from "@/components/status/demo-data-notice";
import { useTheme } from "@/components/theme/theme-provider";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { procurementApi } from "@/lib/api/client";
import {
  getReviewBreakdownFromServerStats,
  getReviewBreakdownLocal,
} from "@/lib/presentation/review-state";
import { useApp } from "@/lib/state/app-context";
import { cn } from "@/lib/utils";

const COLLAPSE_KEY = "revora-sidebar-collapsed";

const MODES = [
  { id: "demo", label: "Demo", icon: FlaskConical, tone: "text-[var(--color-warning)]" },
  { id: "live", label: "Live", icon: Server, tone: "text-[var(--color-brand)]" },
  { id: "pilot", label: "Pilot", icon: ShieldCheck, tone: "text-[var(--color-success)]" },
] as const;

function SidebarContent({
  collapsed = false,
  openReviewCount,
  onNavigate,
  onToggleCollapse,
}: {
  collapsed?: boolean;
  openReviewCount: number;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
}) {
  const pathname = usePathname();
  const { mode, setMode } = useApp();

  return (
    <div className="flex h-full flex-col bg-panel">
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-line-2",
          collapsed ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        <Link
          href="/dashboard"
          onClick={onNavigate}
          aria-label="Revora AI — Panoramica"
          className="inline-flex min-h-8 items-center rounded-md"
        >
          {collapsed ? <RevoraMark size={26} /> : <RevoraLogo size={26} />}
        </Link>
        {onToggleCollapse && !collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Comprimi barra laterale"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-fg-3 transition-colors hover:bg-panel-2 hover:text-fg"
              >
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Comprimi barra laterale</TooltipContent>
          </Tooltip>
        ) : null}
      </div>

      <nav aria-label="Menu applicazione" className="table-scroll flex-1 overflow-y-auto px-2.5 py-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-4 last:mb-0">
            {collapsed ? (
              <div className="mx-auto mb-2 h-px w-6 bg-line" aria-hidden="true" />
            ) : (
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-3">
                {group.label}
              </p>
            )}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(pathname, item.href);
                const badge = item.href === "/review" && openReviewCount > 0 ? openReviewCount : null;

                const linkEl = (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex h-8 items-center gap-2.5 rounded-md text-[13px] font-medium transition-colors",
                      collapsed ? "justify-center px-0" : "px-2.5",
                      active
                        ? "bg-panel-2 text-fg shadow-hair ring-1 ring-line-2"
                        : "text-fg-2 hover:bg-panel-hover hover:text-fg"
                    )}
                  >
                    {active ? (
                      <span
                        className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    ) : null}
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        active ? "text-accent" : "text-fg-3 group-hover:text-fg-2"
                      )}
                      aria-hidden="true"
                    />
                    {collapsed ? (
                      <>
                        <span className="sr-only">
                          {item.label}
                          {badge ? ` (${badge} aperte)` : ""}
                        </span>
                        {badge ? (
                          <span
                            className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-warn"
                            aria-hidden="true"
                          />
                        ) : null}
                      </>
                    ) : (
                      <>
                        <span className="truncate">{item.label}</span>
                        {badge ? (
                          <span
                            data-testid="sidebar-review-badge"
                            className="ml-auto inline-flex min-w-5 items-center justify-center rounded border border-warn-line bg-warn-bg px-1.5 font-mono text-[10px] font-semibold leading-4 text-warn-fg tabular-nums"
                          >
                            {badge}
                          </span>
                        ) : null}
                      </>
                    )}
                  </Link>
                );

                return (
                  <li key={item.href}>
                    {collapsed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                        <TooltipContent side="right" className="flex items-center gap-2">
                          <span>{item.label}</span>
                          {badge ? (
                            <span className="rounded bg-warn-bg px-1.5 font-mono text-[10px] font-semibold text-warn-fg tabular-nums">
                              {badge}
                            </span>
                          ) : null}
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      linkEl
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={cn("shrink-0 border-t border-line-2", collapsed ? "p-2" : "p-3")}>
        {collapsed ? (
          <div className="flex flex-col items-center gap-1">
            {MODES.map((m) => {
              const Icon = m.icon;
              return (
                <Tooltip key={m.id}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      data-testid={`sidebar-mode-${m.id}`}
                      onClick={() => setMode(m.id)}
                      aria-label={`Modalità ${m.label}`}
                      aria-pressed={mode === m.id}
                      className={cn(
                        "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md transition-colors",
                        mode === m.id ? "bg-panel-2 ring-1 ring-line" : "hover:bg-panel-hover"
                      )}
                    >
                      <Icon className={cn("h-3.5 w-3.5", m.tone)} aria-hidden="true" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right">Modalità {m.label}</TooltipContent>
                </Tooltip>
              );
            })}
            {onToggleCollapse ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={onToggleCollapse}
                    aria-label="Espandi barra laterale"
                    className="mt-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-fg-3 transition-colors hover:bg-panel-hover hover:text-fg"
                  >
                    <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">Espandi barra laterale</TooltipContent>
              </Tooltip>
            ) : null}
          </div>
        ) : (
          <>
            <p className="px-1 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-3">
              Modalità operativa
            </p>
            <div className="grid grid-cols-3 gap-0.5 rounded-lg border border-line-2 bg-panel-2 p-0.5">
              {MODES.map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`sidebar-mode-${m.id}`}
                    onClick={() => setMode(m.id)}
                    aria-pressed={mode === m.id}
                    className={cn(
                      "flex min-h-7 cursor-pointer items-center justify-center gap-1 rounded-md py-1 text-[11px] font-medium transition-colors",
                      mode === m.id
                        ? "bg-panel text-fg shadow-hair ring-1 ring-line"
                        : "text-fg-2 hover:text-fg"
                    )}
                  >
                    <Icon className={cn("h-3 w-3", m.tone)} aria-hidden="true" />
                    {m.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-col gap-0.5 text-xs">
              <Link
                href="/demo"
                onClick={onNavigate}
                className="flex min-h-7 items-center gap-2 rounded-md px-2.5 py-1 text-fg-2 transition-colors hover:bg-panel-hover hover:text-fg"
              >
                <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Demo guidata
              </Link>
              <Link
                href="/"
                onClick={onNavigate}
                className="flex min-h-7 items-center gap-2 rounded-md px-2.5 py-1 text-fg-2 transition-colors hover:bg-panel-hover hover:text-fg"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                Sito prodotto
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ThemeToggle() {
  const { resolved, toggle } = useTheme();
  const label = resolved === "dark" ? "Attiva tema chiaro" : "Attiva tema scuro";
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={toggle}
          data-testid="theme-toggle-btn"
          aria-label={label}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-line bg-panel text-fg-2 transition-colors hover:border-line-strong hover:bg-panel-2 hover:text-fg"
        >
          <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
          <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    mode,
    isBackendMode,
    authState,
    authUser,
    apiBaseUrl,
    backendHealth,
    refreshBackendHealth,
    activeComparisons,
    dataRevision,
  } = useApp();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [serverOpenReviews, setServerOpenReviews] = useState<number | null>(null);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {}
  }, []);

  // Keep sidebar open-review badge 100% consistent with server SQLite stats when in authenticated Pilot/Live mode
  useEffect(() => {
    if (!isBackendMode || backendHealth.state !== "online" || authState !== "authenticated") {
      setServerOpenReviews(null);
      return;
    }
    let cancelled = false;
    procurementApi
      .listComparisons({ page: 1, pageSize: 1 }, apiBaseUrl)
      .then((res) => {
        if (!cancelled) {
          setServerOpenReviews(getReviewBreakdownFromServerStats(res.stats).open);
        }
      })
      .catch(() => {
        if (!cancelled) setServerOpenReviews(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isBackendMode, backendHealth.state, authState, apiBaseUrl, dataRevision]);

  const openReviewCount = useMemo(() => {
    if (isBackendMode && serverOpenReviews !== null) {
      return serverOpenReviews;
    }
    return getReviewBreakdownLocal(activeComparisons, mode).open;
  }, [isBackendMode, serverOpenReviews, activeComparisons, mode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      } catch {}
      return !c;
    });
  };

  const breadcrumbs = useMemo(() => getBreadcrumbs(pathname), [pathname]);

  const profileName =
    mode === "demo" ? "Operatore Demo" : authUser ? authUser.username : "Profilo locale";
  const initials = profileName
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-dvh bg-app">
      <aside
        className={cn(
          "hidden border-r border-line transition-[width] duration-200 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col",
          collapsed ? "lg:w-16" : "lg:w-60"
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          openReviewCount={openReviewCount}
          onToggleCollapse={toggleCollapsed}
        />
      </aside>

      <Sheet open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
        <SheetContent side="left" title="Navigazione" description="Sezioni operative Revora AI" className="p-0">
          <SidebarContent
            openReviewCount={openReviewCount}
            onNavigate={() => setMobileDrawerOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col transition-[padding] duration-200",
          collapsed ? "lg:pl-16" : "lg:pl-60"
        )}
      >
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-line bg-app/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Apri menu di navigazione"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-line bg-panel text-fg transition-colors hover:bg-panel-2 lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
              <Link
                href="/dashboard"
                className="hidden min-h-6 shrink-0 items-center rounded px-1 font-medium text-fg-3 transition-colors hover:text-fg xl:inline-flex"
              >
                Workspace
              </Link>
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.label}>
                  <ChevronRight
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 text-fg-3",
                      idx === 0 ? "hidden xl:inline" : "hidden sm:inline"
                    )}
                    aria-hidden="true"
                  />
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="hidden min-h-6 shrink-0 items-center whitespace-nowrap rounded px-1 font-medium text-fg-2 transition-colors hover:text-fg sm:inline-flex"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      aria-current="page"
                      className="truncate whitespace-nowrap font-medium text-fg"
                    >
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Apri ricerca e comandi rapidi"
              className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-md border border-line bg-panel px-2.5 text-xs text-fg-3 transition-colors hover:border-line-strong hover:text-fg-2 md:w-60"
            >
              <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden flex-1 text-left md:inline">Cerca PO, fornitore, SKU…</span>
              <kbd className="hidden rounded border border-line bg-panel-2 px-1.5 font-mono text-[10px] font-medium text-fg-2 md:inline">
                ⌘K
              </kbd>
            </button>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => void refreshBackendHealth()}
                  data-testid="topbar-backend-status"
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-line bg-panel px-2.5 text-xs font-medium text-fg-2 transition-colors hover:border-line-strong hover:bg-panel-2 hover:text-fg"
                >
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    {backendHealth.state === "online" ? (
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-40" />
                    ) : null}
                    <span
                      className={cn(
                        "relative inline-flex h-2 w-2 rounded-full",
                        backendHealth.state === "online"
                          ? "bg-ok"
                          : backendHealth.state === "checking"
                            ? "animate-pulse bg-warn"
                            : "bg-bad"
                      )}
                    />
                  </span>
                  <span className="text-[11px] sm:hidden">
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
              </TooltipTrigger>
              <TooltipContent side="bottom">
                Endpoint backend locale: {backendHealth.url}. Clicca per riverificare.
              </TooltipContent>
            </Tooltip>

            {mode === "demo" ? (
              <DemoDataPill className="hidden xl:inline-flex" />
            ) : mode === "pilot" ? (
              <span
                data-testid="pilot-mode-pill"
                className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-ok-line bg-ok-bg px-2.5 py-0.5 text-xs font-medium text-ok-fg sm:inline-flex"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Modalità Pilot
              </span>
            ) : (
              <span
                data-testid="live-mode-pill"
                className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-accent-line bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent sm:inline-flex"
              >
                <Server className="h-3.5 w-3.5" aria-hidden="true" />
                Live Locale
              </span>
            )}

            <ThemeToggle />

            <Link
              href={mode === "pilot" ? "/pilot" : "/settings"}
              className="flex h-8 items-center gap-2 rounded-md pl-1 pr-1 text-xs text-fg transition-colors hover:bg-panel-2 xl:pr-2.5"
              title={
                mode === "demo"
                  ? "Profilo locale dimostrativo (nessuna autenticazione)"
                  : authUser
                    ? `Utente locale autenticato: ${authUser.username} (${authUser.role})`
                    : "Profilo locale"
              }
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-line-strong bg-[var(--color-inverse)] font-mono text-[10px] font-semibold text-white">
                {initials}
              </span>
              <span className="hidden flex-col leading-tight xl:flex">
                <span className="font-medium">{profileName}</span>
                <span className="text-[10px] text-fg-3">
                  {mode === "demo" ? "Sessione locale" : authUser ? authUser.role : "Non autenticato"}
                </span>
              </span>
            </Link>
          </div>
        </header>

        <main id="main-content" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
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
