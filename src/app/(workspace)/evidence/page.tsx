"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, FileSearch, SlidersHorizontal } from "lucide-react";
import { BackendOfflinePanel } from "@/components/compare/backend-offline-panel";
import { Panel, PanelEmpty } from "@/components/dashboard/panel";
import { DemoDataNotice } from "@/components/status/demo-data-notice";
import { SeverityBadge } from "@/components/status/status-badge";
import { Alert } from "@/components/ui/alert";
import {
  formatDaysDelta,
  formatExactDecimal,
  formatExactMoney,
  formatIsoDate,
  getAnomalyLabel,
  getFieldLabel,
} from "@/lib/presentation/formatters";
import { useApp } from "@/lib/state/app-context";
import type { AnomalySeverity, LineAnomaly } from "@/lib/types/api";
import { cn } from "@/lib/utils";

interface EvidenceItem {
  key: string;
  comparisonId: string;
  po: string | null;
  co: string | null;
  supplier: string | null;
  currency: string | null;
  sku: string;
  unit: string | null;
  scope: "line" | "document";
  sourceLabel: string | null;
  anomaly: LineAnomaly;
}

const SEVERITY_ORDER: Record<AnomalySeverity, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
  INFO: 4,
};

function formatEvidenceValue(
  raw: string | null,
  field: string,
  currency: string | null
): string {
  if (raw === null || raw.trim() === "") return "—";
  if (field === "unit_price" || field === "net_unit_price" || field === "net_total") {
    return formatExactMoney(raw, currency);
  }
  if (field === "delivery_date" || field === "document_date") {
    return formatIsoDate(raw);
  }
  if (field === "quantity") {
    return formatExactDecimal(raw);
  }
  return raw;
}

function formatEvidenceDelta(
  anomaly: LineAnomaly,
  currency: string | null,
  unit?: string | null
): string {
  if (!anomaly.delta) return "—";
  const currSymbol = currency ? (currency.toUpperCase() === "EUR" ? "€" : currency) : "";
  if (anomaly.code === "PRICE_MISMATCH" || anomaly.code === "EXTRA_LINE") {
    const sign = anomaly.delta.startsWith("-") || anomaly.delta.startsWith("+") ? "" : "+";
    return `${sign}${formatExactDecimal(anomaly.delta)}${currSymbol ? ` ${currSymbol}` : ""}`;
  }
  if (anomaly.code === "QUANTITY_MISMATCH" || anomaly.code === "MISSING_LINE") {
    return `${formatExactDecimal(anomaly.delta)}${unit ? ` ${unit}` : ""}`;
  }
  if (anomaly.code === "DELIVERY_DELAY" || anomaly.code === "DELIVERY_EARLY") {
    return formatDaysDelta(anomaly.delta);
  }
  return anomaly.delta;
}

export default function EvidencePage() {
  const router = useRouter();
  const { mode, backendHealth, activeComparisons } = useApp();
  const [query, setQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<"ALL" | AnomalySeverity>("ALL");
  const [codeFilter, setCodeFilter] = useState<string>("ALL");

  const allEvidence = useMemo<EvidenceItem[]>(() => {
    const items: EvidenceItem[] = [];
    for (const rec of activeComparisons) {
      const c = rec.data;

      // Include document-level header anomalies as well
      for (const [idx, anom] of (c.document_anomalies ?? []).entries()) {
        items.push({
          key: `${c.comparison_id}-doc-${idx}`,
          comparisonId: c.comparison_id,
          po: c.purchase_order_number,
          co: c.confirmation_number,
          supplier: c.supplier_name,
          currency: c.currency,
          sku: "Intestazione",
          unit: null,
          scope: "document",
          sourceLabel: null,
          anomaly: anom,
        });
      }

      for (const line of c.lines) {
        const page = line.confirmed?.source_page ?? line.ordered?.source_page ?? null;
        const row = line.confirmed?.source_row ?? line.ordered?.source_row ?? null;
        const sourceRef = line.confirmed?.source_reference ?? line.ordered?.source_reference ?? null;
        const sourceLabel =
          sourceRef ??
          (page != null || row != null
            ? [page != null ? `p.${page}` : null, row != null ? `r.${row}` : null]
                .filter(Boolean)
                .join(" · ")
            : null);

        for (const [idx, anom] of line.anomalies.entries()) {
          items.push({
            key: `${c.comparison_id}-${line.id}-${idx}`,
            comparisonId: c.comparison_id,
            po: c.purchase_order_number,
            co: c.confirmation_number,
            supplier: c.supplier_name,
            currency: c.currency,
            sku: line.sku ?? line.id,
            unit: line.ordered?.unit ?? line.confirmed?.unit ?? null,
            scope: "line",
            sourceLabel,
            anomaly: anom,
          });
        }
      }
    }

    return items.sort(
      (a, b) => SEVERITY_ORDER[a.anomaly.severity] - SEVERITY_ORDER[b.anomaly.severity]
    );
  }, [activeComparisons]);

  const availableCodes = useMemo(() => {
    const set = new Set<string>();
    for (const e of allEvidence) set.add(e.anomaly.code);
    return Array.from(set);
  }, [allEvidence]);

  const severityCounts = useMemo(() => {
    const map: Record<AnomalySeverity, number> = {
      CRITICAL: 0,
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
      INFO: 0,
    };
    for (const e of allEvidence) {
      map[e.anomaly.severity] += 1;
    }
    return map;
  }, [allEvidence]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEvidence.filter((e) => {
      if (severityFilter !== "ALL" && e.anomaly.severity !== severityFilter) return false;
      if (codeFilter !== "ALL" && e.anomaly.code !== codeFilter) return false;
      if (q) {
        const hit = [
          e.po,
          e.co,
          e.supplier,
          e.sku,
          e.anomaly.code,
          getAnomalyLabel(e.anomaly.code),
          e.anomaly.message,
        ].some((v) => (v ?? "").toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [allEvidence, query, severityFilter, codeFilter]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-balance text-2xl font-semibold tracking-[-0.03em] text-fg">
            Evidence Explorer
          </h1>
          <p className="mt-1 text-pretty text-sm leading-relaxed text-fg-2">
            Ogni scostamento con valore atteso, valore confermato, delta e posizione nel documento
            sorgente quando restituita dal motore.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex-1 min-w-[210px] sm:w-64 sm:flex-initial">
            <span className="sr-only">Filtra evidenze</span>
            <FileSearch
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fg-3"
              aria-hidden="true"
            />
            <input
              type="search"
              data-testid="evidence-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtra per PO, SKU, fornitore…"
              className="h-9 w-full rounded-md border border-line bg-panel pl-8 pr-3 text-xs text-fg placeholder:text-fg-3 focus:border-accent focus:outline-none"
            />
          </label>

          {availableCodes.length > 0 ? (
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-fg-3" aria-hidden="true" />
              <select
                aria-label="Filtra per tipo anomalia"
                value={codeFilter}
                onChange={(e) => setCodeFilter(e.target.value)}
                className="h-9 cursor-pointer rounded-md border border-line bg-panel px-2.5 text-xs text-fg focus:border-accent focus:outline-none"
              >
                <option value="ALL">Tutte le tipologie</option>
                {availableCodes.map((code) => (
                  <option key={code} value={code}>
                    {getAnomalyLabel(code)}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
      </div>

      {mode === "demo" ? (
        <DemoDataNotice detail="Evidenze estratte dal dataset dimostrativo. Le coordinate di pagina/riga non sono mai inventate quando assenti dal payload." />
      ) : backendHealth.state === "offline" ? (
        <BackendOfflinePanel title="Backend locale offline — impossibile caricare le evidenze reali" />
      ) : allEvidence.length === 0 ? (
        <Alert variant="info" title="Evidenze da confronti aperti nella sessione locale">
          Evidence Explorer aggrega le evidenze riga per riga dei confronti caricati in sessione. Apri
          un confronto dallo{" "}
          <Link href="/comparisons" className="font-semibold underline">
            storico confronti
          </Link>{" "}
          oppure esegui un nuovo confronto per ispezionarne qui tutte le evidenze.
        </Alert>
      ) : null}

      {/* Severity Filter Chips */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtra per gravità">
        {(
          [
            { key: "ALL" as const, label: "Tutte", count: allEvidence.length },
            { key: "CRITICAL" as const, label: "Critica", count: severityCounts.CRITICAL },
            { key: "HIGH" as const, label: "Alta", count: severityCounts.HIGH },
            { key: "MEDIUM" as const, label: "Media", count: severityCounts.MEDIUM },
            { key: "LOW" as const, label: "Bassa", count: severityCounts.LOW },
          ] as const
        )
          .filter((item) => item.key === "ALL" || item.count > 0)
          .map((chip) => {
            const active = severityFilter === chip.key;
            return (
              <button
                key={chip.key}
                type="button"
                aria-pressed={active}
                onClick={() => setSeverityFilter(chip.key)}
                className={cn(
                  "inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-accent-line bg-accent-soft text-accent"
                    : "border-line bg-panel text-fg-2 hover:border-line-strong hover:bg-panel-2 hover:text-fg"
                )}
              >
                <span>{chip.label}</span>
                <span
                  className={cn(
                    "rounded px-1 font-mono text-[10.5px] tabular-nums",
                    active ? "bg-panel/80 text-accent" : "bg-panel-2 text-fg-3"
                  )}
                >
                  {chip.count}
                </span>
              </button>
            );
          })}
      </div>

      <Panel
        id="evidence"
        title={`${filtered.length} ${filtered.length === 1 ? "evidenza" : "evidenze"}`}
        description="Ordinate per gravità. Clic o Invio su una riga per aprire il confronto completo."
      >
        {filtered.length === 0 ? (
          <PanelEmpty title="Nessuna evidenza trovata">
            Non ci sono anomalie che corrispondono ai filtri attuali.
          </PanelEmpty>
        ) : (
          <div className="table-scroll overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-line-2 bg-panel-2/40 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-fg-3">
                  <th scope="col" className="px-5 py-2.5">
                    Documento / SKU
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Anomalia
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Atteso
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Confermato
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Scostamento
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Fonte
                  </th>
                  <th scope="col" className="px-5 py-2.5">
                    Gravità
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-2">
                {filtered.map((e) => {
                  const href = `/comparisons/${e.comparisonId}`;
                  return (
                    <tr
                      key={e.key}
                      tabIndex={0}
                      onClick={() => router.push(href)}
                      onKeyDown={(ev) => {
                        if (ev.key === "Enter") {
                          ev.preventDefault();
                          router.push(href);
                        }
                      }}
                      className="group cursor-pointer transition-colors hover:bg-panel-hover focus-visible:bg-accent-soft/50 focus-visible:outline-none"
                    >
                      <td className="whitespace-nowrap px-5 py-3">
                        <Link
                          href={href}
                          onClick={(ev) => ev.stopPropagation()}
                          className="inline-flex min-h-6 items-center gap-1 font-mono text-[12px] font-semibold text-fg transition-colors group-hover:text-accent"
                        >
                          {e.po ?? "—"}
                          <ArrowUpRight
                            className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100"
                            aria-hidden="true"
                          />
                        </Link>
                        <div className="flex items-center gap-1.5 text-[11px] text-fg-3">
                          <span className="font-mono font-medium text-fg-2">{e.sku}</span>
                          {e.supplier ? <span className="truncate max-w-[140px]">· {e.supplier}</span> : null}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-medium text-fg">{getAnomalyLabel(e.anomaly.code)}</div>
                        <div className="text-[11px] text-fg-3">{getFieldLabel(e.anomaly.field)}</div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono text-xs tabular-nums text-fg-2">
                        {formatEvidenceValue(e.anomaly.expected, e.anomaly.field, e.currency)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono text-xs font-medium tabular-nums text-fg">
                        {formatEvidenceValue(e.anomaly.actual, e.anomaly.field, e.currency)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums text-bad-fg">
                        {formatEvidenceDelta(e.anomaly, e.currency, e.unit)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono text-[11px] text-fg-3">
                        {e.sourceLabel ?? "Non dichiarata"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3">
                        <SeverityBadge severity={e.anomaly.severity} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
