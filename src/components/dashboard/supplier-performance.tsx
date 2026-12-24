import React from "react";
import Link from "next/link";
import type { SupplierPerf } from "@/components/dashboard/use-dashboard-data";
import { Panel, PanelEmpty } from "@/components/dashboard/panel";
import { cn } from "@/lib/utils";

function rateTone(rate: number) {
  if (rate >= 90) return { bar: "bg-ok", text: "text-ok-fg" };
  if (rate >= 60) return { bar: "bg-warn", text: "text-warn-fg" };
  return { bar: "bg-bad", text: "text-bad-fg" };
}

export function SupplierPerformance({ suppliers }: { suppliers: SupplierPerf[] }) {
  return (
    <Panel
      id="suppliers"
      title="Affidabilità fornitori"
      description="Righe confermate senza differenze"
      action={
        <Link href="/suppliers" className="text-xs font-medium text-fg-2 hover:text-fg">
          Tutti
        </Link>
      }
    >
      {suppliers.length === 0 ? (
        <PanelEmpty title="Nessun fornitore">I fornitori compaiono dopo il primo confronto.</PanelEmpty>
      ) : (
        <ul className="divide-y divide-line-2">
          {suppliers.map((s) => {
            const tone = s.conformity != null ? rateTone(s.conformity) : null;
            return (
              <li key={s.name} className="flex flex-col gap-2 px-4 py-3 sm:px-5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-[13px] font-medium text-fg">{s.name}</span>
                  {s.conformity != null && tone ? (
                    <span className={cn("font-mono text-xs font-medium tabular-nums", tone.text)}>{s.conformity}%</span>
                  ) : (
                    <span className="font-mono text-xs tabular-nums text-fg-2">{s.anomalies} anomalie</span>
                  )}
                </div>
                {s.conformity != null && tone ? (
                  <span className="h-1 overflow-hidden rounded-full bg-panel-2" aria-hidden="true">
                    <span className={cn("block h-full rounded-full", tone.bar)} style={{ width: `${s.conformity}%` }} />
                  </span>
                ) : null}
                <span className="text-[11px] text-fg-3">
                  {s.comparisons} {s.comparisons === 1 ? "confronto" : "confronti"} · {s.anomalies} anomalie
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
