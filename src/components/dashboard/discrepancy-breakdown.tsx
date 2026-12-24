"use client";

import React, { useState } from "react";
import type { AnomalyBreakdownDatum } from "@/components/dashboard/anomaly-breakdown-chart";
import { Panel, PanelEmpty } from "@/components/dashboard/panel";
import { SEVERITY_ORDER } from "@/components/dashboard/use-dashboard-data";
import { SEVERITY_LABELS } from "@/lib/presentation/formatters";
import type { AnomalySeverity } from "@/lib/types/api";
import { cn } from "@/lib/utils";

const TONE_BAR: Record<AnomalyBreakdownDatum["tone"], string> = {
  danger: "bg-bad",
  warning: "bg-warn",
  brand: "bg-accent",
};

const SEVERITY_BAR: Record<AnomalySeverity, string> = {
  CRITICAL: "bg-bad",
  HIGH: "bg-bad/75",
  MEDIUM: "bg-warn",
  LOW: "bg-accent",
  INFO: "bg-line-strong",
};

function Bars({ items }: { items: { key: string; label: string; count: number; bar: string }[] }) {
  const max = Math.max(...items.map((i) => i.count), 1);
  const total = items.reduce((s, i) => s + i.count, 0);
  return (
    <ul className="flex flex-col gap-3 px-4 py-4 sm:px-5">
      {items.map((item) => (
        <li key={item.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5">
          <span className="truncate text-[13px] text-fg-2">{item.label}</span>
          <span className="font-mono text-xs tabular-nums text-fg">
            <span className="font-medium">{item.count}</span>
            <span className="ml-1.5 text-fg-3">{total ? Math.round((item.count / total) * 100) : 0}%</span>
          </span>
          <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-panel-2" aria-hidden="true">
            <span
              className={cn("block h-full rounded-full transition-[width] duration-500", item.bar)}
              style={{ width: `${(item.count / max) * 100}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function DiscrepancyBreakdown({
  byType,
  bySeverity,
}: {
  byType: AnomalyBreakdownDatum[];
  bySeverity: Record<AnomalySeverity, number> | null;
}) {
  const [view, setView] = useState<"type" | "severity">("type");
  const activeView = bySeverity ? view : "type";

  const typeItems = byType
    .slice(0, 7)
    .map((d) => ({ key: d.code, label: d.label, count: d.count, bar: TONE_BAR[d.tone] }));
  const severityItems = bySeverity
    ? SEVERITY_ORDER.filter((s) => bySeverity[s] > 0).map((s) => ({
        key: s,
        label: SEVERITY_LABELS[s],
        count: bySeverity[s],
        bar: SEVERITY_BAR[s],
      }))
    : [];

  const items = activeView === "type" ? typeItems : severityItems;

  return (
    <Panel
      id="breakdown"
      title="Ripartizione differenze"
      description="Anomalie rilevate su tutte le righe"
      action={
        bySeverity ? (
          <div
            role="tablist"
            aria-label="Vista ripartizione"
            className="flex rounded-md border border-line-2 bg-panel-2 p-0.5"
          >
            {(
              [
                ["type", "Tipo"],
                ["severity", "Gravità"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeView === key}
                onClick={() => setView(key)}
                className={cn(
                  "inline-flex min-h-6 cursor-pointer items-center rounded px-2.5 text-[11px] font-medium transition-colors",
                  activeView === key
                    ? "bg-panel text-fg shadow-hair ring-1 ring-line"
                    : "text-fg-2 hover:text-fg"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        <PanelEmpty title="Nessuna anomalia">Tutte le righe analizzate sono conformi.</PanelEmpty>
      ) : (
        <Bars items={items} />
      )}
    </Panel>
  );
}
