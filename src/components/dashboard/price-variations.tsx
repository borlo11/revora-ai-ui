import React from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, TrendingDown, TrendingUp } from "lucide-react";
import type { PriceVariation } from "@/components/dashboard/use-dashboard-data";
import { Panel, PanelEmpty } from "@/components/dashboard/panel";
import { formatExactDecimal, formatExactMoney } from "@/lib/presentation/formatters";
import { formatItalianPercent } from "@/lib/presentation/review-state";
import { cn } from "@/lib/utils";

export function PriceVariations({ items, available }: { items: PriceVariation[]; available: boolean }) {
  return (
    <Panel
      id="price"
      title="Variazioni di prezzo"
      description="Righe con prezzo unitario confermato diverso dall'ordine di acquisto"
      action={
        items.length > 0 ? (
          <Link
            href="/evidence"
            className="inline-flex min-h-6 items-center gap-1 rounded px-1.5 text-xs font-medium text-fg-2 transition-colors hover:bg-panel-2 hover:text-fg"
          >
            Esplora evidenze
          </Link>
        ) : null
      }
    >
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
            const unitDeltaFormatted =
              v.unitDelta != null
                ? `${v.unitDelta.startsWith("-") || v.unitDelta.startsWith("+") ? "" : "+"}${formatExactDecimal(v.unitDelta)} ${v.currency === "EUR" ? "€" : v.currency ?? ""}${v.unit ? `/${v.unit}` : ""}`.trim()
                : null;

            return (
              <li key={`${v.comparisonId}-${v.sku}-${i}`}>
                <Link
                  href={`/comparisons/${v.comparisonId}`}
                  className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-panel-hover sm:px-5"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[12.5px] font-semibold text-fg transition-colors group-hover:text-accent">
                        {v.sku}
                      </span>
                      {v.purchaseOrderNumber ? (
                        <span
                          data-testid="price-variation-po"
                          className="rounded border border-line bg-panel-2 px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none text-fg-2"
                        >
                          {v.purchaseOrderNumber}
                        </span>
                      ) : null}
                      {v.supplier ? (
                        <span className="hidden truncate text-[11px] text-fg-3 md:inline">
                          · {v.supplier}
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 block truncate text-[11.5px] text-fg-3">
                      {v.description ?? v.supplier ?? "—"}
                    </span>
                  </span>

                  <span className="hidden flex-col items-end sm:flex">
                    <span className="flex items-center gap-1.5 font-mono text-xs tabular-nums text-fg-2">
                      <span className="text-fg-3 line-through decoration-line-strong">
                        {v.expected ? formatExactMoney(v.expected, v.currency) : "—"}
                      </span>
                      <ArrowRight className="h-3 w-3 text-fg-3" aria-hidden="true" />
                      <span className="font-medium text-fg">
                        {v.actual ? formatExactMoney(v.actual, v.currency) : "—"}
                      </span>
                    </span>
                    {unitDeltaFormatted ? (
                      <span className="font-mono text-[10.5px] tabular-nums text-fg-3">
                        {unitDeltaFormatted}
                        {v.quantity ? ` · ${formatExactDecimal(v.quantity)} ${v.unit ?? ""}`.trimEnd() : ""}
                      </span>
                    ) : null}
                  </span>

                  <span
                    className={cn(
                      "inline-flex min-w-[72px] items-center justify-end gap-1 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums",
                      up
                        ? "border-bad-line bg-bad-bg text-bad-fg"
                        : "border-ok-line bg-ok-bg text-ok-fg"
                    )}
                  >
                    <Trend className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {v.percent != null ? formatItalianPercent(v.percent, true) : "—"}
                  </span>

                  <ChevronRight
                    className="hidden h-4 w-4 shrink-0 text-fg-3 transition-transform group-hover:translate-x-0.5 group-hover:text-fg sm:block"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
