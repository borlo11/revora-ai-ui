"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Filter } from "lucide-react";
import { DemoDataPill } from "@/components/status/demo-data-notice";
import { StatusBadge } from "@/components/status/status-badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { DEMO_EXAMPLE_MAP, DEMO_EXAMPLES } from "@/lib/fixtures/demo-catalog";
import {
  formatExactDecimal,
  formatExactMoney,
  formatIsoDate,
  getAnomalyLabel,
} from "@/lib/presentation/formatters";
import { cn } from "@/lib/utils";

export function InteractiveDemoWidget() {
  const [scenarioId, setScenarioId] = useState<string>("standard");
  const [onlyAnomalies, setOnlyAnomalies] = useState<boolean>(false);

  const activeComparison = DEMO_EXAMPLE_MAP[scenarioId] ?? DEMO_EXAMPLE_MAP.standard!;
  const visibleLines = onlyAnomalies
    ? activeComparison.lines.filter((l) => l.status !== "MATCH")
    : activeComparison.lines;

  return (
    <div className="rounded-2xl border border-[var(--color-border-default)] bg-[var(--color-surface)] shadow-[0_2px_10px_rgba(17,24,39,0.04)] overflow-hidden">
      {/* Top selector bar */}
      <div className="flex flex-col gap-3 border-b border-[var(--color-border-default)] bg-[var(--color-canvas)] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Scenari dimostrativi">
          {DEMO_EXAMPLES.map((ex) => {
            const active = ex.id === scenarioId;
            return (
              <button
                key={ex.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setScenarioId(ex.id)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "border-[var(--color-brand)] bg-[var(--color-brand-solid)] text-white"
                    : "border-[var(--color-border-default)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]"
                )}
              >
                {ex.name}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <DemoDataPill />
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--color-ink-secondary)] cursor-pointer">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Solo anomalie</span>
            <Switch
              checked={onlyAnomalies}
              onCheckedChange={setOnlyAnomalies}
              aria-label="Mostra solo righe con anomalie"
            />
          </label>
        </div>
      </div>

      {/* Document meta strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
          <span>
            <span className="text-[var(--color-ink-secondary)]">Ordine: </span>
            <strong className="font-mono font-semibold text-[var(--color-ink-primary)]">
              {activeComparison.purchase_order_number}
            </strong>
          </span>
          <span>
            <span className="text-[var(--color-ink-secondary)]">Conferma: </span>
            <strong className="font-mono font-semibold text-[var(--color-ink-primary)]">
              {activeComparison.confirmation_number}
            </strong>
          </span>
          <span>
            <span className="text-[var(--color-ink-secondary)]">Fornitore: </span>
            <strong className="font-semibold text-[var(--color-ink-primary)]">
              {activeComparison.supplier_name}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs tabular-nums text-[var(--color-ink-secondary)]">
            Esposizione prezzo:{" "}
            <strong className="font-semibold text-[var(--color-ink-primary)]">
              {formatExactMoney(activeComparison.summary.price_exposure, activeComparison.currency)}
            </strong>
          </span>
          <StatusBadge status={activeComparison.status} scope="document" />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto table-scroll">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--color-border-default)] bg-[var(--color-canvas)]/60 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)]">
              <th className="px-4 py-2.5">Stato</th>
              <th className="px-4 py-2.5">Codice</th>
              <th className="px-4 py-2.5">Descrizione</th>
              <th className="px-4 py-2.5 text-right">Q.tà (Ord. / Conf.)</th>
              <th className="px-4 py-2.5 text-right">Prezzo (Ord. / Conf.)</th>
              <th className="px-4 py-2.5">Consegna</th>
              <th className="px-4 py-2.5">Anomalia rilevata</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border-subtle)]">
            {visibleLines.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-xs text-[var(--color-ink-secondary)]">
                  Nessuna anomalia presente in questo scenario: tutte le righe sono conformi.
                </td>
              </tr>
            ) : (
              visibleLines.map((line) => (
                <tr key={line.id} className="hover:bg-[var(--color-surface-hover)]">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge status={line.status} />
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-[var(--color-ink-primary)] whitespace-nowrap">
                    {line.sku ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-primary)] max-w-[210px] truncate">
                    {line.description}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                    {line.ordered ? `${formatExactDecimal(line.ordered.quantity)} ${line.ordered.unit ?? ""}` : "—"}
                    {" / "}
                    <span
                      className={cn(
                        line.ordered?.quantity !== line.confirmed?.quantity ||
                          line.ordered?.unit !== line.confirmed?.unit
                          ? "font-semibold text-[var(--color-danger-fg)]"
                          : "text-[var(--color-ink-primary)]"
                      )}
                    >
                      {line.confirmed
                        ? `${formatExactDecimal(line.confirmed.quantity)} ${line.confirmed.unit ?? ""}`
                        : "Assente"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                    {line.ordered ? formatExactMoney(line.ordered.unit_price, activeComparison.currency) : "—"}
                    {" / "}
                    <span
                      className={cn(
                        line.ordered?.unit_price !== line.confirmed?.unit_price
                          ? "font-semibold text-[var(--color-danger-fg)]"
                          : "text-[var(--color-ink-primary)]"
                      )}
                    >
                      {line.confirmed
                        ? formatExactMoney(line.confirmed.unit_price, activeComparison.currency)
                        : "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                    <span
                      className={cn(
                        line.ordered?.delivery_date !== line.confirmed?.delivery_date
                          ? "font-semibold text-[var(--color-warning-fg)]"
                          : "text-[var(--color-ink-secondary)]"
                      )}
                    >
                      {formatIsoDate(line.confirmed?.delivery_date ?? line.ordered?.delivery_date)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-secondary)]">
                    {line.anomalies.length > 0 ? (
                      <span className="font-medium text-[var(--color-ink-primary)]">
                        {getAnomalyLabel(line.anomalies[0]!.code)}
                      </span>
                    ) : (
                      <span>Conforme</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer action */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-default)] bg-[var(--color-canvas)]/60 px-5 py-3.5">
        <p className="text-xs text-[var(--color-ink-secondary)]">
          Vuoi ispezionare ogni riga con il pannello laterale completo, filtri ed esportazione?
        </p>
        <Button variant="primary" size="sm" asChild>
          <Link href={`/comparisons/${activeComparison.comparison_id}`}>
            Apri nella dashboard
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
