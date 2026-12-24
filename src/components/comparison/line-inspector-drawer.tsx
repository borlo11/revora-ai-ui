"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileWarning,
  Info,
} from "lucide-react";
import { SeverityBadge, StatusBadge } from "@/components/status/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  formatDiscountPercent,
  formatExactDecimal,
  formatExactMoney,
  formatIsoDate,
  getAnomalyLabel,
  getFieldLabel,
  MATCH_METHOD_LABELS,
} from "@/lib/presentation/formatters";
import type { ComparisonLine, DocumentLineValues } from "@/lib/types/api";
import { cn } from "@/lib/utils";

interface LineInspectorDrawerProps {
  line: ComparisonLine | null;
  currency: string | null;
  purchaseOrderNumber: string;
  confirmationNumber: string;
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onSelectPrevious: () => void;
  onSelectNext: () => void;
}

interface CompareFieldRow {
  key: string;
  label: string;
  orderedValue: string;
  confirmedValue: string;
  isChanged: boolean;
}

function formatLineSource(side: DocumentLineValues | null): string | null {
  if (!side) return null;
  if (side.source_reference) return side.source_reference;
  const parts: string[] = [];
  if (typeof side.source_page === "number") parts.push(`Pagina ${side.source_page}`);
  if (typeof side.source_row === "number") parts.push(`Riga ${side.source_row}`);
  return parts.length > 0 ? parts.join(" · ") : null;
}

export function LineInspectorDrawer({
  line,
  currency,
  purchaseOrderNumber,
  confirmationNumber,
  currentIndex,
  totalCount,
  onClose,
  onSelectPrevious,
  onSelectNext,
}: LineInspectorDrawerProps) {
  if (!line) return null;

  const ord = line.ordered;
  const conf = line.confirmed;
  const anomalyFields = new Set(line.anomalies.map((a) => a.field));

  const ordDiscount = ord?.discount_percent ?? ord?.discount ?? null;
  const confDiscount = conf?.discount_percent ?? conf?.discount ?? null;

  const fieldRows: CompareFieldRow[] = [
    {
      key: "quantity",
      label: "Quantità",
      orderedValue: ord ? formatExactDecimal(ord.quantity) : "Non presente",
      confirmedValue: conf ? formatExactDecimal(conf.quantity) : "Assente in conferma",
      isChanged:
        anomalyFields.has("quantity") ||
        (line.status !== "MATCH" && ord !== null && conf !== null && ord.quantity !== conf.quantity) ||
        ord === null ||
        conf === null,
    },
    {
      key: "unit",
      label: "Unità di misura",
      orderedValue: ord?.unit ?? "—",
      confirmedValue: conf?.unit ?? "—",
      isChanged:
        anomalyFields.has("unit") ||
        (line.status !== "MATCH" && ord !== null && conf !== null && ord.unit !== conf.unit),
    },
    {
      key: "unit_price",
      label: "Prezzo unitario",
      orderedValue: ord ? formatExactMoney(ord.unit_price, currency) : "—",
      confirmedValue: conf ? formatExactMoney(conf.unit_price, currency) : "—",
      isChanged:
        anomalyFields.has("unit_price") ||
        (line.status !== "MATCH" && ord !== null && conf !== null && ord.unit_price !== conf.unit_price),
    },
    {
      key: "delivery_date",
      label: "Data di consegna",
      orderedValue: formatIsoDate(ord?.delivery_date),
      confirmedValue: conf
        ? conf.delivery_date
          ? formatIsoDate(conf.delivery_date)
          : "Da confermare / assente"
        : "—",
      isChanged:
        anomalyFields.has("delivery_date") ||
        (line.status !== "MATCH" && ord !== null && conf !== null && ord.delivery_date !== conf.delivery_date),
    },
  ];

  if (
    ordDiscount !== null ||
    confDiscount !== null ||
    anomalyFields.has("discount") ||
    anomalyFields.has("discount_percent")
  ) {
    fieldRows.push({
      key: "discount_percent",
      label: "Sconto %",
      orderedValue: ordDiscount !== null ? formatDiscountPercent(ordDiscount) : "—",
      confirmedValue: confDiscount !== null ? formatDiscountPercent(confDiscount) : "—",
      isChanged:
        anomalyFields.has("discount") ||
        anomalyFields.has("discount_percent") ||
        ordDiscount !== confDiscount,
    });
  }

  if (ord?.net_unit_price || conf?.net_unit_price || anomalyFields.has("net_unit_price")) {
    fieldRows.push({
      key: "net_unit_price",
      label: "Netto unitario",
      orderedValue: ord?.net_unit_price ? formatExactMoney(ord.net_unit_price, currency) : "—",
      confirmedValue: conf?.net_unit_price ? formatExactMoney(conf.net_unit_price, currency) : "—",
      isChanged:
        anomalyFields.has("net_unit_price") || ord?.net_unit_price !== conf?.net_unit_price,
    });
  }

  if (ord?.supplier_sku || conf?.supplier_sku || anomalyFields.has("supplier_sku")) {
    fieldRows.push({
      key: "supplier_sku",
      label: "Codice fornitore",
      orderedValue: ord?.supplier_sku ?? "—",
      confirmedValue: conf?.supplier_sku ?? "—",
      isChanged:
        anomalyFields.has("supplier_sku") || ord?.supplier_sku !== conf?.supplier_sku,
    });
  }

  if (anomalyFields.has("sku")) {
    const skuAnomaly = line.anomalies.find((a) => a.field === "sku");
    fieldRows.unshift({
      key: "sku",
      label: "Codice articolo",
      orderedValue: skuAnomaly?.expected ?? ord?.sku ?? line.sku ?? "—",
      confirmedValue: skuAnomaly?.actual ?? conf?.sku ?? line.sku ?? "—",
      isChanged: true,
    });
  }

  const ordSource = formatLineSource(ord);
  const confSource = formatLineSource(conf);
  const hasSourceRef = Boolean(ordSource || confSource);
  const measures = line.measures;
  const confirmationParts = line.confirmation_parts ?? [];
  const hasMeasures =
    measures &&
    (measures.price_variation !== null && measures.price_variation !== undefined ||
      measures.ordered_net_total !== null && measures.ordered_net_total !== undefined ||
      measures.confirmed_net_total !== null && measures.confirmed_net_total !== undefined ||
      measures.delivery_days !== null && measures.delivery_days !== undefined);

  return (
    <Sheet open={Boolean(line)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        title={`${line.sku ?? line.id} — ${line.description ?? "Descrizione non indicata"}`}
        description={`Confronto riga ${line.id} · ${purchaseOrderNumber} vs ${confirmationNumber}`}
        data-testid="line-inspector-drawer"
      >
        <div className="space-y-6 p-5">
          {/* Status + Navigation strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border-default)] bg-[var(--color-canvas)] px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={line.status} />
              <span className="font-mono text-xs text-[var(--color-ink-secondary)] tabular-nums">
                Riga {currentIndex + 1} di {totalCount}
              </span>
              {line.method ? (
                <Badge variant="neutral" className="text-[10px]">
                  Abbinamento: {MATCH_METHOD_LABELS[line.method] ?? line.method}
                </Badge>
              ) : null}
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onSelectPrevious}
                disabled={currentIndex <= 0}
                aria-label="Riga precedente"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Prec.
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onSelectNext}
                disabled={currentIndex >= totalCount - 1}
                aria-label="Riga successiva"
              >
                Succ.
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {line.comparison_basis && ord?.unit !== conf?.unit ? (
            <p className="rounded-lg border border-[var(--color-border-subtle)] p-3 text-sm">
              <strong>Base di confronto</strong> · {line.comparison_basis}
            </p>
          ) : null}
          {line.suggestion ? (
            <div className="rounded-xl border border-[var(--color-info-border)] bg-[var(--color-info-bg)] p-3 text-xs text-[var(--color-info-fg)]">
              <strong className="font-semibold">Suggerimento di verifica:</strong> possibile
              corrispondenza con{" "}
              <code className="font-mono font-semibold">{line.suggestion}</code> (mantenuta
              separata per controllo operatore).
            </div>
          ) : null}

          {/* Missing or Extra Line Alert */}
          {!conf ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] p-3.5 text-xs text-[var(--color-danger-fg)]">
              <FileWarning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Riga mancante nella conferma del fornitore</p>
                <p className="mt-0.5 text-[var(--color-ink-primary)]/80">
                  L&apos;articolo è presente nell&apos;ordine {purchaseOrderNumber} ma non compare
                  in {confirmationNumber}.
                </p>
              </div>
            </div>
          ) : !ord ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] p-3.5 text-xs text-[var(--color-danger-fg)]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Voce aggiuntiva non presente nell&apos;ordine</p>
                <p className="mt-0.5 text-[var(--color-ink-primary)]/80">
                  Questa riga compare nella conferma {confirmationNumber} ma non è stata ordinata in{" "}
                  {purchaseOrderNumber}.
                </p>
              </div>
            </div>
          ) : null}

          {/* Side-by-side field comparison */}
          <section aria-label="Confronto campi documento">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-secondary)]">
              Valori a confronto
            </h3>

            <div className="mt-3 overflow-hidden rounded-xl border border-[var(--color-border-default)]">
              <div className="grid grid-cols-12 border-b border-[var(--color-border-default)] bg-[var(--color-canvas)] px-3.5 py-2 text-[11px] font-semibold text-[var(--color-ink-secondary)]">
                <div className="col-span-4">Campo</div>
                <div className="col-span-4">Ordine ({purchaseOrderNumber})</div>
                <div className="col-span-4">Conferma ({confirmationNumber})</div>
              </div>

              <div className="divide-y divide-[var(--color-border-subtle)] bg-[var(--color-surface)]">
                {fieldRows.map((row) => (
                  <div
                    key={row.key}
                    className={cn(
                      "grid grid-cols-12 items-center gap-2 px-3.5 py-3 text-xs",
                      row.isChanged && "bg-[var(--color-danger-bg)]/35"
                    )}
                  >
                    <div className="col-span-4 font-medium text-[var(--color-ink-secondary)] flex items-center gap-1.5">
                      <span>{row.label}</span>
                      {row.isChanged ? (
                        <span className="rounded bg-[var(--color-danger-bg)] border border-[var(--color-danger-border)] px-1 py-0.2 text-[10px] font-semibold text-[var(--color-danger-fg)]">
                          Diff.
                        </span>
                      ) : null}
                    </div>
                    <div className="col-span-4 font-mono tabular-nums text-[var(--color-ink-primary)] break-words">
                      {row.orderedValue}
                    </div>
                    <div className="col-span-4 font-mono tabular-nums break-words">
                      {row.isChanged ? (
                        <span className="inline-block rounded-md border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-2 py-0.5 font-semibold text-[var(--color-danger-fg)]">
                          {row.confirmedValue}
                        </span>
                      ) : (
                        <span className="text-[var(--color-ink-primary)]">{row.confirmedValue}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Quantitative measures from backend RC 0.2.1 */}
          {hasMeasures && measures ? (
            <section aria-label="Misure economiche e logistiche">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-secondary)]">
                Misure calcolate (Decimal)
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-[var(--color-border-default)] bg-[var(--color-canvas)]/70 p-3.5 text-xs tabular-nums">
                <div>
                  <span className="block text-[11px] text-[var(--color-ink-muted)]">
                    Netto ordinato riga
                  </span>
                  <span className="font-mono font-semibold text-[var(--color-ink-primary)]">
                    {formatExactMoney(measures.ordered_net_total, currency)}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[var(--color-ink-muted)]">
                    Netto confermato riga
                  </span>
                  <span className="font-mono font-semibold text-[var(--color-ink-primary)]">
                    {formatExactMoney(measures.confirmed_net_total, currency)}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[var(--color-ink-muted)]">
                    Effetto prezzo (q.tà comune)
                  </span>
                  <span className="font-mono font-semibold text-[var(--color-ink-primary)]">
                    {formatExactMoney(measures.price_variation, currency)}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[var(--color-ink-muted)]">
                    Variazione prezzo % / giorni
                  </span>
                  <span className="font-mono font-semibold text-[var(--color-ink-primary)]">
                    {measures.price_delta_percent
                      ? `${formatExactDecimal(measures.price_delta_percent)}%`
                      : "—"}
                    {" · "}
                    {typeof measures.delivery_days === "number"
                      ? `${measures.delivery_days > 0 ? "+" : ""}${measures.delivery_days} gg`
                      : "—"}
                  </span>
                </div>
              </div>
            </section>
          ) : null}

          {/* Split confirmation parts */}
          {confirmationParts.length > 0 ? (
            <section aria-label="Tranche di conferma aggregate">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-secondary)]">
                Tranche ricevute ({confirmationParts.length})
              </h3>
              <div className="mt-2 space-y-2">
                {confirmationParts.map((part, pIdx) => (
                  <div
                    key={`${part.line_id ?? pIdx}`}
                    className="rounded-lg border border-[var(--color-border-default)] bg-[var(--color-canvas)] px-3 py-2 text-xs tabular-nums"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[var(--color-ink-primary)]">
                        Tranche {pIdx + 1} (ID {part.line_id ?? "—"})
                      </span>
                      <span className="font-mono text-[var(--color-ink-secondary)]">
                        {formatExactDecimal(part.quantity)} {part.unit ?? ""} ·{" "}
                        {formatIsoDate(part.delivery_date)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* Detected Anomalies */}
          <section aria-label="Anomalie rilevate sulla riga">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-secondary)]">
              Dettaglio anomalie ({line.anomalies.length})
            </h3>

            {line.anomalies.length === 0 ? (
              <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-[var(--color-success-border)] bg-[var(--color-success-bg)] p-4 text-xs text-[var(--color-success-fg)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Riga pienamente conforme: nessuna variazione rilevata tra ordine e conferma.
                </span>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                {line.anomalies.map((anomaly, index) => (
                  <div
                    key={`${anomaly.code}-${index}`}
                    className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-surface)] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--color-ink-primary)]">
                          {getAnomalyLabel(anomaly.code)}
                        </span>
                        <Badge variant="neutral" className="font-mono text-[10px]">
                          {anomaly.code}
                        </Badge>
                      </div>
                      <SeverityBadge severity={anomaly.severity} />
                    </div>

                    <p className="text-xs leading-5 text-[var(--color-ink-secondary)]">
                      {anomaly.message}
                    </p>

                    <div className="grid grid-cols-3 gap-2 rounded-lg bg-[var(--color-canvas)] p-2.5 text-[11px] tabular-nums">
                      <div>
                        <span className="block text-[var(--color-ink-muted)]">Campo</span>
                        <span className="font-medium text-[var(--color-ink-primary)]">
                          {getFieldLabel(anomaly.field)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[var(--color-ink-muted)]">Atteso → Rilevato</span>
                        <span className="font-mono font-medium text-[var(--color-ink-primary)] break-all">
                          {anomaly.expected ?? "—"} → {anomaly.actual ?? "—"}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[var(--color-ink-muted)]">Scostamento</span>
                        <span className="font-mono font-semibold text-[var(--color-danger-fg)]">
                          {anomaly.delta ?? "Da verificare"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Source document reference — NEVER fabricate page/row coordinates */}
          <section className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] p-4">
            <div className="flex items-start gap-2.5 text-xs">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ink-secondary)]" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold text-[var(--color-ink-primary)]">
                  Riferimento al documento originale
                </p>
                {hasSourceRef ? (
                  <div className="space-y-1 font-mono text-[11px] text-[var(--color-ink-secondary)]">
                    <p>Ordine: {ordSource ?? "non disponibile"}</p>
                    <p>Conferma: {confSource ?? "non disponibile"}</p>
                  </div>
                ) : (
                  <p className="leading-5 text-[var(--color-ink-secondary)]">
                    Posizione originale nel file non restituita dal backend per questa riga.
                    L&apos;interfaccia non genera riferimenti presunti di pagina o riga.
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
