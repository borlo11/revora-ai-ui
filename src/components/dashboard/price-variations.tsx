import React from "react";
import Link from "next/link";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import type { PriceVariation } from "@/components/dashboard/use-dashboard-data";
import { Panel, PanelEmpty } from "@/components/dashboard/panel";
import { formatExactMoney } from "@/lib/presentation/formatters";
import { cn } from "@/lib/utils";

export function PriceVariations({ items, available }: { items: PriceVariation[]; available: boolean }) {
  return (
    <Panel id="price" title="Variazioni di prezzo" description="Righe con prezzo confermato diverso dall'ordine">
      {!available ? (
        <PanelEmpty title="Dettaglio per riga non disponibile">
          Apri un confronto per vedere le variazioni di prezzo riga per riga.
        </PanelEmpty>
      ) : items.length === 0 ? (
        <PanelEmpty title="Nessuna variazione">I prezzi confermati coincidono con quelli d&apos;ordine.</PanelEmpty>
      ) : (
        <ul className="divide-y divide-line-2">
          {items.map((v, i) => {
            const up = (v.percent ?? 0) > 0;
            const Trend = up ? TrendingUp : TrendingDown;
            return (
              <li key={`${v.comparisonId}-${v.sku}-${i}`}>
                <Link
                  href={`/comparisons/${v.comparisonId}`}
                  className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-panel-hover sm:px-5"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-[12.5px] font-medium text-fg">{v.sku}</span>
                    <span className="block truncate text-[11px] text-fg-3">{v.description ?? v.supplier ?? "—"}</span>
                  </span>
                  <span className="hidden items-center gap-1.5 font-mono text-xs tabular-nums text-fg-2 sm:flex">
                    <span className="text-fg-3 line-through decoration-line-strong">
                      {v.expected ? formatExactMoney(v.expected, v.currency) : "—"}
                    </span>
                    <ArrowRight className="h-3 w-3 text-fg-3" aria-hidden="true" />
                    <span className="text-fg">{v.actual ? formatExactMoney(v.actual, v.currency) : "—"}</span>
                  </span>
                  <span
                    className={cn(
                      "inline-flex min-w-16 items-center justify-end gap-1 font-mono text-xs font-medium tabular-nums",
                      up ? "text-bad-fg" : "text-ok-fg"
                    )}
                  >
                    <Trend className="h-3.5 w-3.5" aria-hidden="true" />
                    {v.percent != null ? `${up ? "+" : ""}${v.percent.toFixed(1)}%` : "—"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
