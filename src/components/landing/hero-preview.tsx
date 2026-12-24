"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { DemoDataPill } from "@/components/status/demo-data-notice";
import { StatusBadge } from "@/components/status/status-badge";
import { SHARED_STANDARD_COMPARISON } from "@/lib/fixtures/shared-demo-scenario";
import {
  formatExactDecimal,
  formatExactMoney,
  formatIsoDate,
  getAnomalyLabel,
} from "@/lib/presentation/formatters";
import { cn } from "@/lib/utils";

export function HeroPreview() {
  const data = SHARED_STANDARD_COMPARISON;
  const [selectedId, setSelectedId] = useState<string>("L001");
  const selectedLine = data.lines.find((l) => l.id === selectedId) ?? data.lines[0];

  return (
    <div className="rounded-2xl border border-[var(--color-border-default)] bg-[var(--color-surface)] shadow-[var(--shadow-elevated)] overflow-hidden">
      {/* Window chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-default)] bg-[var(--color-canvas)] px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-border-strong)]" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-border-strong)]" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-border-strong)]" aria-hidden="true" />
          <span className="ml-2 truncate font-mono text-xs text-[var(--color-ink-secondary)]">
            {data.purchase_order_number} / {data.confirmation_number} · {data.supplier_name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <DemoDataPill />
          <StatusBadge status={data.status} scope="document" />
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-px border-b border-[var(--color-border-default)] bg-[var(--color-border-default)] sm:grid-cols-4">
        <div className="bg-[var(--color-surface)] px-4 py-3">
          <p className="text-[11px] font-medium text-[var(--color-ink-secondary)]">Righe analizzate</p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums text-[var(--color-ink-primary)]">
            {data.summary.total_lines}
          </p>
        </div>
        <div className="bg-[var(--color-surface)] px-4 py-3">
          <p className="text-[11px] font-medium text-[var(--color-ink-secondary)]">Conformi</p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums text-[var(--color-success-fg)]">
            {data.summary.matched_lines}
          </p>
        </div>
        <div className="bg-[var(--color-surface)] px-4 py-3">
          <p className="text-[11px] font-medium text-[var(--color-ink-secondary)]">Con anomalie</p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums text-[var(--color-danger-fg)]">
            {data.summary.discrepancy_lines}
          </p>
        </div>
        <div className="bg-[var(--color-surface)] px-4 py-3">
          <p className="text-[11px] font-medium text-[var(--color-ink-secondary)]">
            Incremento prezzo da verificare
          </p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums text-[var(--color-danger-fg)]">
            +{formatExactMoney(data.summary.price_exposure, data.currency)}
          </p>
        </div>
      </div>

      {/* Split interactive table + quick diff inspector */}
      <div className="grid lg:grid-cols-12">
        <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[var(--color-border-default)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--color-border-subtle)] bg-[var(--color-canvas)]/70 text-[11px] font-medium text-[var(--color-ink-secondary)]">
                  <th className="px-3.5 py-2.5">Stato</th>
                  <th className="px-3 py-2.5">Articolo</th>
                  <th className="px-3 py-2.5 text-right">Ord. / Conf.</th>
                  <th className="px-3.5 py-2.5 text-right">Variazione</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-subtle)]">
                {data.lines.map((line) => {
                  const active = line.id === selectedLine?.id;
                  const primaryAnomaly = line.anomalies[0];
                  return (
                    <tr
                      key={line.id}
                      tabIndex={0}
                      onClick={() => setSelectedId(line.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(line.id);
                        }
                      }}
                      className={cn(
                        "cursor-pointer transition-colors focus-visible:bg-[var(--color-brand-soft)]/70 focus-visible:outline-none",
                        active
                          ? "bg-[var(--color-brand-soft)]/70 shadow-[inset_3px_0_0_var(--color-brand)]"
                          : "hover:bg-[var(--color-surface-hover)]"
                      )}
                    >
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <StatusBadge status={line.status} />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-mono text-[11px] font-semibold text-[var(--color-ink-primary)]">
                          {line.sku}
                        </div>
                        <div className="truncate max-w-[165px] text-[11px] text-[var(--color-ink-secondary)]">
                          {line.description}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                        {line.confirmed ? (
                          <span className="text-[var(--color-ink-primary)]">
                            {formatExactDecimal(line.ordered?.quantity)} →{" "}
                            {formatExactDecimal(line.confirmed.quantity)} {line.ordered?.unit}
                          </span>
                        ) : (
                          <span className="font-medium text-[var(--color-danger-fg)]">
                            Assente in conferma
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                        {primaryAnomaly ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[var(--color-danger-fg)]">
                            {getAnomalyLabel(primaryAnomaly.code)}
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        ) : (
                          <span className="text-[var(--color-success-fg)]">Nessuna</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right detail snapshot */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-[var(--color-canvas)]/45 p-4">
          {selectedLine ? (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-ink-secondary)]">
                    Dettaglio riga selezionata
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--color-ink-primary)]">
                    <span className="font-mono">{selectedLine.sku}</span> — {selectedLine.description}
                  </p>
                </div>
                <StatusBadge status={selectedLine.status} />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] p-3">
                  <p className="text-[11px] font-semibold text-[var(--color-ink-secondary)]">
                    Ordine ({data.purchase_order_number})
                  </p>
                  <dl className="mt-2 space-y-1.5 text-xs tabular-nums">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--color-ink-secondary)]">Q.tà</dt>
                      <dd className="font-medium text-[var(--color-ink-primary)]">
                        {selectedLine.ordered
                          ? `${formatExactDecimal(selectedLine.ordered.quantity)} ${selectedLine.ordered.unit ?? ""}`
                          : "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--color-ink-secondary)]">Prezzo</dt>
                      <dd className="font-medium text-[var(--color-ink-primary)]">
                        {selectedLine.ordered
                          ? formatExactMoney(selectedLine.ordered.unit_price, data.currency)
                          : "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--color-ink-secondary)]">Consegna</dt>
                      <dd className="font-medium text-[var(--color-ink-primary)]">
                        {formatIsoDate(selectedLine.ordered?.delivery_date)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] p-3">
                  <p className="text-[11px] font-semibold text-[var(--color-ink-secondary)]">
                    Conferma ({data.confirmation_number})
                  </p>
                  {selectedLine.confirmed ? (
                    <dl className="mt-2 space-y-1.5 text-xs tabular-nums">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[var(--color-ink-secondary)]">Q.tà</dt>
                        <dd
                          className={cn(
                            "font-medium",
                            selectedLine.ordered?.quantity !== selectedLine.confirmed.quantity
                              ? "rounded bg-[var(--color-danger-bg)] px-1 text-[var(--color-danger-fg)]"
                              : "text-[var(--color-ink-primary)]"
                          )}
                        >
                          {formatExactDecimal(selectedLine.confirmed.quantity)}{" "}
                          {selectedLine.confirmed.unit ?? ""}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[var(--color-ink-secondary)]">Prezzo</dt>
                        <dd
                          className={cn(
                            "font-medium",
                            selectedLine.ordered?.unit_price !== selectedLine.confirmed.unit_price
                              ? "rounded bg-[var(--color-danger-bg)] px-1 text-[var(--color-danger-fg)]"
                              : "text-[var(--color-ink-primary)]"
                          )}
                        >
                          {formatExactMoney(selectedLine.confirmed.unit_price, data.currency)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[var(--color-ink-secondary)]">Consegna</dt>
                        <dd
                          className={cn(
                            "font-medium",
                            selectedLine.ordered?.delivery_date !== selectedLine.confirmed.delivery_date
                              ? "rounded bg-[var(--color-warning-bg)] px-1 text-[var(--color-warning-fg)]"
                              : "text-[var(--color-ink-primary)]"
                          )}
                        >
                          {formatIsoDate(selectedLine.confirmed.delivery_date)}
                        </dd>
                      </div>
                    </dl>
                  ) : (
                    <p className="mt-2 rounded bg-[var(--color-danger-bg)] px-2 py-1.5 text-xs font-medium text-[var(--color-danger-fg)]">
                      Articolo non presente nella conferma ricevuta.
                    </p>
                  )}
                </div>
              </div>

              {selectedLine.anomalies.length > 0 ? (
                <div className="rounded-lg border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-3 py-2 text-xs text-[var(--color-danger-fg)]">
                  <span className="font-semibold">
                    {getAnomalyLabel(selectedLine.anomalies[0]!.code)}:
                  </span>{" "}
                  {selectedLine.anomalies[0]!.message}
                </div>
              ) : (
                <div className="rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-3 py-2 text-xs text-[var(--color-success-fg)]">
                  Tutti i campi della riga corrispondono esattamente all&apos;ordine di acquisto.
                </div>
              )}
            </div>
          ) : null}

          <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border-subtle)] pt-3">
            <span className="text-[11px] text-[var(--color-ink-secondary)]">
              Seleziona una riga per confrontare i valori
            </span>
            <Link
              href="/comparisons/cmp_001"
              className="inline-flex min-h-6 items-center gap-1 rounded px-1.5 text-xs font-semibold text-[var(--color-brand)] transition-colors hover:bg-[var(--color-brand-soft)]"
            >
              Apri analisi completa
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
