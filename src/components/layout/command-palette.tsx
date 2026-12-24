"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowRight, CornerDownLeft, FileText, Moon, Search, Sun } from "lucide-react";
import { ALL_NAV_ITEMS } from "@/components/layout/nav-config";
import { StatusBadge } from "@/components/status/status-badge";
import { useTheme } from "@/components/theme/theme-provider";
import { useApp } from "@/lib/state/app-context";
import { cn } from "@/lib/utils";

interface PaletteItem {
  id: string;
  group: "Documenti" | "Navigazione" | "Azioni";
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  meta?: React.ReactNode;
  run: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { activeComparisons, setMode, mode } = useApp();
  const { resolved, toggle } = useTheme();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setCursor(0);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const go = (href: string) => () => {
      onOpenChange(false);
      router.push(href);
    };
    const q = query.trim().toLowerCase();

    const docs: PaletteItem[] = activeComparisons
      .filter((rec) => {
        if (!q) return true;
        const d = rec.data;
        return [d.purchase_order_number, d.confirmation_number, d.supplier_name, d.comparison_id]
          .concat(d.lines.map((l) => l.sku))
          .some((v) => (v ?? "").toLowerCase().includes(q));
      })
      .slice(0, q ? 6 : 4)
      .map((rec) => ({
        id: `doc-${rec.data.comparison_id}`,
        group: "Documenti",
        label: `${rec.data.purchase_order_number ?? "—"} / ${rec.data.confirmation_number ?? "—"}`,
        hint: rec.data.supplier_name ?? undefined,
        icon: FileText,
        meta: <StatusBadge status={rec.data.status} scope="document" />,
        run: go(`/comparisons/${rec.data.comparison_id}`),
      }));

    const nav: PaletteItem[] = ALL_NAV_ITEMS.filter(
      (n) => !q || `${n.label} ${n.keywords ?? ""}`.toLowerCase().includes(q)
    ).map((n) => ({
      id: `nav-${n.href}`,
      group: "Navigazione",
      label: n.label,
      icon: n.icon,
      run: go(n.href),
    }));

    const actions: PaletteItem[] = [
      {
        id: "act-theme",
        group: "Azioni" as const,
        label: resolved === "dark" ? "Passa al tema chiaro" : "Passa al tema scuro",
        icon: resolved === "dark" ? Sun : Moon,
        run: () => toggle(),
      },
      ...(["demo", "live", "pilot"] as const)
        .filter((m) => m !== mode)
        .map((m) => ({
          id: `act-mode-${m}`,
          group: "Azioni" as const,
          label: `Attiva modalità ${m === "demo" ? "Demo" : m === "live" ? "Live Locale" : "Pilot"}`,
          icon: ArrowRight,
          run: () => {
            setMode(m);
            onOpenChange(false);
          },
        })),
    ].filter((a) => !q || a.label.toLowerCase().includes(q));

    if (q) {
      actions.push({
        id: "act-search",
        group: "Azioni",
        label: `Cerca “${query.trim()}” nello storico confronti`,
        icon: Search,
        run: go(`/comparisons?q=${encodeURIComponent(query.trim())}`),
      });
    }

    return [...docs, ...nav, ...actions];
  }, [activeComparisons, query, resolved, toggle, mode, setMode, router, onOpenChange]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${cursor}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      items[cursor]?.run();
    }
  };

  let lastGroup = "";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] animate-fade-in" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[12vh] z-50 w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-line bg-raised shadow-elev animate-fade-up"
        >
          <DialogPrimitive.Title className="sr-only">Comandi rapidi</DialogPrimitive.Title>
          <div className="flex items-center gap-2.5 border-b border-line-2 px-4">
            <Search className="h-4 w-4 shrink-0 text-fg-3" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Cerca PO, fornitore, SKU o comando…"
              aria-label="Cerca documenti e comandi"
              role="combobox"
              aria-expanded="true"
              aria-controls="command-palette-list"
              aria-activedescendant={items[cursor] ? `cmd-${items[cursor].id}` : undefined}
              className="h-12 w-full bg-transparent text-sm text-fg placeholder:text-fg-3 focus:outline-none"
            />
            <kbd className="hidden shrink-0 rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-fg-3 sm:inline">
              ESC
            </kbd>
          </div>

          <ul
            id="command-palette-list"
            ref={listRef}
            role="listbox"
            className="table-scroll max-h-[min(60vh,420px)] overflow-y-auto p-1.5"
          >
            {items.length === 0 ? (
              <li className="px-3 py-8 text-center text-xs text-fg-2">
                Nessun risultato per &ldquo;{query}&rdquo;.
              </li>
            ) : (
              items.map((item, idx) => {
                const header = item.group !== lastGroup ? item.group : null;
                lastGroup = item.group;
                const Icon = item.icon;
                return (
                  <React.Fragment key={item.id}>
                    {header ? (
                      <li
                        role="presentation"
                        className="px-2.5 pb-1 pt-2.5 text-[10px] font-medium uppercase tracking-[0.08em] text-fg-3"
                      >
                        {header}
                      </li>
                    ) : null}
                    <li
                      id={`cmd-${item.id}`}
                      role="option"
                      aria-selected={idx === cursor}
                      data-index={idx}
                      onMouseMove={() => setCursor(idx)}
                      onClick={item.run}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm",
                        idx === cursor ? "bg-panel-2 text-fg" : "text-fg-2"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-fg-3" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">
                        <span className={cn(item.group === "Documenti" && "font-mono text-[13px]")}>
                          {item.label}
                        </span>
                        {item.hint ? (
                          <span className="ml-2 text-xs text-fg-3">{item.hint}</span>
                        ) : null}
                      </span>
                      {item.meta}
                      {idx === cursor ? (
                        <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-fg-3" aria-hidden="true" />
                      ) : null}
                    </li>
                  </React.Fragment>
                );
              })
            )}
          </ul>
          <div className="flex items-center justify-between gap-3 border-t border-line-2 bg-panel-2 px-4 py-2 text-[11px] text-fg-3">
            <span>
              <kbd className="font-mono">↑↓</kbd> naviga · <kbd className="font-mono">↵</kbd> apri
            </span>
            <span>Revora AI</span>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
