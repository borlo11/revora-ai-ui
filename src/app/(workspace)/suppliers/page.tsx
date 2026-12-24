"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, MapPin, Search } from "lucide-react";
import { BackendOfflinePanel } from "@/components/compare/backend-offline-panel";
import { DemoDataNotice } from "@/components/status/demo-data-notice";
import { StatusBadge } from "@/components/status/status-badge";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { procurementApi } from "@/lib/api/client";
import { DEMO_SUPPLIERS } from "@/lib/fixtures/demo-catalog";
import {
  aggregateCurrencyExposures,
  formatExactMoney,
  formatIsoDate,
  getAnomalyLabel,
} from "@/lib/presentation/formatters";
import { useApp } from "@/lib/state/app-context";
import type { ComparisonListResponse } from "@/lib/types/api";
import type { DemoSupplier } from "@/lib/types/domain";

export default function SuppliersPage() {
  const { mode, isBackendMode, backendHealth, authState, apiBaseUrl, liveComparisons, dataRevision } =
    useApp();
  const [query, setQuery] = useState("");
  const [onlyWithAnomalies, setOnlyWithAnomalies] = useState(false);
  const [serverData, setServerData] = useState<ComparisonListResponse | null>(null);

  useEffect(() => {
    if (!isBackendMode || backendHealth.state !== "online" || authState === "unauthenticated") {
      setServerData(null);
      return;
    }
    let cancelled = false;
    procurementApi
      .listComparisons({ page: 1, pageSize: 1 }, apiBaseUrl)
      .then((res) => {
        if (!cancelled) setServerData(res);
      })
      .catch(() => {
        if (!cancelled) setServerData(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isBackendMode, backendHealth.state, authState, apiBaseUrl, dataRevision]);

  const useServer = Boolean(isBackendMode && serverData);

  const suppliersList = useMemo<DemoSupplier[]>(() => {
    if (mode === "demo") {
      return DEMO_SUPPLIERS;
    }

    if (useServer && serverData) {
      return serverData.stats.suppliers.map((sup, idx) => {
        const currs = Object.keys(sup.exposures_by_currency);
        const mixed = currs.length > 1;
        return {
          id: `srv_${idx + 1}`,
          name: sup.supplier_name,
          vatCode: "Da SQLite cifrato",
          category: "Aggregato da storico reale backend",
          city: "—",
          comparisonsCount: sup.comparisons,
          anomalyComparisonsCount: sup.discrepancies,
          reviewComparisonsCount: sup.reviews,
          totalPriceExposure:
            !mixed && currs.length === 1 ? sup.exposures_by_currency[currs[0]!]! : "",
          currency: !mixed && currs.length === 1 ? currs[0]! : "EUR",
          mostFrequentAnomaly: sup.top_anomaly_code,
          lastComparisonId: sup.last_comparison_id,
          lastStatus: sup.last_status,
          lastDocumentDate: sup.last_created_at.slice(0, 10),
        };
      });
    }

    const map = new Map<
      string,
      DemoSupplier & {
        exposureItems: { currency: string | null; exposure: string | null }[];
        mixedCurrency: boolean;
      }
    >();
    for (const rec of liveComparisons) {
      const c = rec.data;
      const supplierName = c.supplier_name ?? "Fornitore non indicato";
      const firstAnomaly =
        c.document_anomalies?.[0]?.code ??
        c.lines.flatMap((l) => l.anomalies)[0]?.code ??
        null;
      const existing = map.get(supplierName);
      if (existing) {
        existing.comparisonsCount += 1;
        if (c.status === "DISCREPANCY") existing.anomalyComparisonsCount += 1;
        if (c.status === "REVIEW_REQUIRED") existing.reviewComparisonsCount += 1;
        existing.exposureItems.push({ currency: c.currency, exposure: c.summary.price_exposure });
        const agg = aggregateCurrencyExposures(existing.exposureItems);
        existing.mixedCurrency = agg.mixed;
        existing.totalPriceExposure = agg.amount ?? "";
        existing.currency = agg.currency ?? "EUR";
      } else {
        const items = [{ currency: c.currency, exposure: c.summary.price_exposure }];
        const agg = aggregateCurrencyExposures(items);
        map.set(supplierName, {
          id: `live_${map.size + 1}`,
          name: supplierName,
          vatCode: "Da documento live",
          category: "Aggregato da sessione locale",
          city: "—",
          comparisonsCount: 1,
          anomalyComparisonsCount: c.status === "DISCREPANCY" ? 1 : 0,
          reviewComparisonsCount: c.status === "REVIEW_REQUIRED" ? 1 : 0,
          totalPriceExposure: agg.amount ?? "",
          currency: agg.currency ?? "EUR",
          mostFrequentAnomaly: firstAnomaly,
          lastComparisonId: c.comparison_id,
          lastStatus: c.status,
          lastDocumentDate: rec.createdAt.slice(0, 10),
          exposureItems: items,
          mixedCurrency: agg.mixed,
        });
      }
    }
    return Array.from(map.values());
  }, [mode, useServer, serverData, liveComparisons]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return suppliersList.filter((sup) => {
      if (
        onlyWithAnomalies &&
        sup.anomalyComparisonsCount === 0 &&
        sup.reviewComparisonsCount === 0
      ) {
        return false;
      }
      if (q) {
        return (
          sup.name.toLowerCase().includes(q) ||
          sup.category.toLowerCase().includes(q) ||
          sup.city.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [suppliersList, query, onlyWithAnomalies]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)]">
          Fornitori
        </h1>
        <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
          Monitoraggio dell&apos;affidabilità delle conferme d&apos;ordine e delle anomalie
          ricorrenti per fornitore.
        </p>
      </div>

      {mode === "demo" ? (
        <DemoDataNotice detail="Anagrafiche fornitori fittizie (codici fiscali/P.IVA segnaposto) create esclusivamente per la dimostrazione locale." />
      ) : (
        <div className="space-y-3">
          {backendHealth.state === "offline" ? (
            <BackendOfflinePanel title="Backend offline — impossibile caricare fornitori reali" />
          ) : null}
          <Alert variant="info" title={useServer ? "Vista aggregata da SQLite cifrato" : "Vista derivata dalla sessione browser"}>
            {useServer
              ? "Dati calcolati esclusivamente dai confronti reali salvati nel database locale (nessuna anagrafica ERP o P.IVA inventata)."
              : "Questa vista aggrega i confronti disponibili in sessione."}
          </Alert>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <label htmlFor="suppliers-search" className="sr-only">
            Cerca fornitore
          </label>
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-ink-muted)]"
            aria-hidden="true"
          />
          <input
            id="suppliers-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca ragione sociale, categoria o sede..."
            className="h-9 w-full rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] pl-8 pr-3 text-xs text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-brand)] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => setOnlyWithAnomalies((prev) => !prev)}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            onlyWithAnomalies
              ? "border-[var(--color-brand)] bg-[var(--color-brand-soft)] text-[var(--color-brand)]"
              : "border-[var(--color-border-default)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]"
          }`}
        >
          {onlyWithAnomalies ? "Solo fornitori con scostamenti (attivo)" : "Filtra fornitori con scostamenti"}
        </button>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-xs text-[var(--color-ink-secondary)]">
            {suppliersList.length === 0
              ? "Nessun fornitore rilevato nello storico corrente."
              : "Nessun fornitore corrisponde ai filtri selezionati."}
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto table-scroll">
            <table className="w-full min-w-[840px] text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--color-border-default)] bg-[var(--color-canvas)]/70 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)]">
                  <th className="px-4 py-3">Fornitore</th>
                  <th className="px-4 py-3">Origine</th>
                  <th className="px-4 py-3 text-right">Confronti</th>
                  <th className="px-4 py-3 text-right">Doc. con scostamenti</th>
                  <th className="px-4 py-3">Anomalia prevalente</th>
                  <th className="px-4 py-3 text-right">Esp. prezzo</th>
                  <th className="px-4 py-3">Ultimo esito</th>
                  <th className="px-4 py-3 text-right">Ultimo doc.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-subtle)] bg-[var(--color-surface)]">
                {filtered.map((sup) => (
                  <tr
                    key={sup.id}
                    className="transition-colors hover:bg-[var(--color-surface-hover)]"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-start gap-2.5">
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border-default)] bg-[var(--color-canvas)] text-[var(--color-ink-secondary)]">
                          <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </div>
                        <div>
                          <div className="font-semibold text-[var(--color-ink-primary)]">
                            {sup.name}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--color-ink-secondary)]">
                            <span className="font-mono">{sup.vatCode}</span>
                            {sup.city !== "—" ? (
                              <span className="inline-flex items-center gap-0.5">
                                <MapPin className="h-3 w-3" aria-hidden="true" />
                                {sup.city}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[var(--color-ink-secondary)]">
                      {sup.category}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums text-[var(--color-ink-primary)]">
                      {sup.comparisonsCount}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                      {sup.anomalyComparisonsCount + sup.reviewComparisonsCount > 0 ? (
                        <span className="font-semibold text-[var(--color-danger-fg)]">
                          {sup.anomalyComparisonsCount + sup.reviewComparisonsCount}
                        </span>
                      ) : (
                        <span className="text-[var(--color-success-fg)]">0</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {sup.mostFrequentAnomaly ? (
                        <Badge variant="neutral">{getAnomalyLabel(sup.mostFrequentAnomaly)}</Badge>
                      ) : (
                        <span className="text-[var(--color-success-fg)]">Nessuna</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-medium tabular-nums text-[var(--color-ink-primary)] whitespace-nowrap">
                      {sup.totalPriceExposure === ""
                        ? "ND / multi-valuta"
                        : formatExactMoney(sup.totalPriceExposure, sup.currency)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusBadge status={sup.lastStatus} scope="document" />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <Link
                        href={`/comparisons/${sup.lastComparisonId}`}
                        className="inline-flex min-h-6 items-center gap-1 rounded px-1.5 font-medium text-[var(--color-brand)] hover:bg-[var(--color-brand-soft)]"
                      >
                        {formatIsoDate(sup.lastDocumentDate)}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
