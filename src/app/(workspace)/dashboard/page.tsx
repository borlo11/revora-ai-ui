"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  Euro,
  Eye,
  FileDiff,
  FileStack,
} from "lucide-react";
import { BackendOfflinePanel } from "@/components/compare/backend-offline-panel";
import {
  AnomalyBreakdownChart,
  type AnomalyBreakdownDatum,
} from "@/components/dashboard/anomaly-breakdown-chart";
import { DemoDataNotice } from "@/components/status/demo-data-notice";
import { StatusBadge } from "@/components/status/status-badge";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { procurementApi } from "@/lib/api/client";
import {
  aggregateCurrencyExposures,
  formatDateTime,
  formatExactMoney,
  getAnomalyLabel,
} from "@/lib/presentation/formatters";
import { useApp } from "@/lib/state/app-context";
import type { ComparisonListResponse } from "@/lib/types/api";

export default function DashboardPage() {
  const {
    mode,
    isBackendMode,
    backendHealth,
    authState,
    apiBaseUrl,
    activeComparisons,
    dataRevision,
  } = useApp();

  const [serverData, setServerData] = useState<ComparisonListResponse | null>(null);
  const [serverLoading, setServerLoading] = useState(false);

  useEffect(() => {
    if (!isBackendMode || backendHealth.state !== "online" || authState === "unauthenticated") {
      setServerData(null);
      return;
    }
    let cancelled = false;
    setServerLoading(true);
    procurementApi
      .listComparisons({ page: 1, pageSize: 6, sortBy: "created_at", sortDir: "desc" }, apiBaseUrl)
      .then((res) => {
        if (!cancelled) setServerData(res);
      })
      .catch(() => {
        if (!cancelled) setServerData(null);
      })
      .finally(() => {
        if (!cancelled) setServerLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isBackendMode, backendHealth.state, authState, apiBaseUrl, dataRevision]);

  const useServer = Boolean(isBackendMode && serverData);

  const metrics = useMemo(() => {
    if (useServer && serverData) {
      const s = serverData.stats;
      const currencies = Object.keys(s.exposures_by_currency);
      const mixed = currencies.length > 1;
      const singleCurrency = currencies.length === 1 ? currencies[0]! : null;
      const singleAmount = singleCurrency ? s.exposures_by_currency[singleCurrency]! : null;
      const anomalyChartData: AnomalyBreakdownDatum[] = Object.entries(s.anomalies_by_code)
        .map(([code, count]) => ({
          code,
          label: getAnomalyLabel(code),
          count,
          tone: (
            code === "PRICE_MISMATCH" || code === "MISSING_LINE" || code === "EXTRA_LINE"
              ? "danger"
              : code === "DELIVERY_DELAY" ||
                  code === "UNIT_MISMATCH" ||
                  code === "FIELD_REVIEW_REQUIRED"
                ? "warning"
                : "brand"
          ) as AnomalyBreakdownDatum["tone"],
        }))
        .sort((a, b) => b.count - a.count);

      const topSuppliers = s.suppliers
        .filter((sup) => sup.total_anomalies > 0)
        .slice(0, 5)
        .map((sup) => {
          const sCurrs = Object.keys(sup.exposures_by_currency);
          return {
            name: sup.supplier_name,
            totalComparisons: sup.comparisons,
            anomalyCount: sup.total_anomalies,
            mixed: sCurrs.length > 1,
            currency: sCurrs.length === 1 ? sCurrs[0]! : null,
            amount: sCurrs.length === 1 ? sup.exposures_by_currency[sCurrs[0]!]! : null,
            latestId: sup.last_comparison_id,
          };
        });

      return {
        total: s.total_comparisons,
        matched: s.matched,
        discrepancy: s.discrepancy,
        review: s.review_required,
        pendingReview: s.pending_review,
        confirmedByHuman: s.confirmed_by_human,
        exposureMixed: mixed,
        exposureCurrency: singleCurrency,
        exposureAmount: singleAmount,
        excludedNullCount: s.uncalculable_exposures,
        anomalyChartData,
        topSuppliers,
        latestRows: serverData.items.map((item) => ({
          comparison_id: item.comparison_id,
          purchase_order_number: item.purchase_order_number,
          confirmation_number: item.confirmation_number,
          supplier_name: item.supplier_name,
          status: item.status,
          total_lines: item.summary.total_lines,
          discrepancy_lines: item.summary.discrepancy_lines,
          review_lines: item.summary.review_lines,
          price_exposure: item.summary.price_exposure,
          currency: item.currency,
          createdAt: item.created_at,
        })),
      };
    }

    const total = activeComparisons.length;
    let matched = 0;
    let discrepancy = 0;
    let review = 0;
    const exposureItems: { currency: string | null; exposure: string | null }[] = [];
    const anomalyCounts = new Map<string, number>();
    const supplierStats = new Map<
      string,
      {
        name: string;
        totalComparisons: number;
        anomalyCount: number;
        exposureItems: { currency: string | null; exposure: string | null }[];
        latestId: string;
      }
    >();

    for (const rec of activeComparisons) {
      const c = rec.data;
      if (c.status === "MATCH") matched += 1;
      if (c.status === "DISCREPANCY") discrepancy += 1;
      if (c.status === "REVIEW_REQUIRED") review += 1;
      exposureItems.push({ currency: c.currency, exposure: c.summary.price_exposure });

      let docAnomalies = 0;
      for (const anom of c.document_anomalies ?? []) {
        docAnomalies += 1;
        anomalyCounts.set(anom.code, (anomalyCounts.get(anom.code) ?? 0) + 1);
      }
      for (const line of c.lines) {
        for (const anom of line.anomalies) {
          docAnomalies += 1;
          anomalyCounts.set(anom.code, (anomalyCounts.get(anom.code) ?? 0) + 1);
        }
      }

      const supplierName = c.supplier_name ?? "Fornitore non indicato";
      const prev = supplierStats.get(supplierName);
      if (prev) {
        prev.totalComparisons += 1;
        prev.anomalyCount += docAnomalies;
        prev.exposureItems.push({ currency: c.currency, exposure: c.summary.price_exposure });
      } else {
        supplierStats.set(supplierName, {
          name: supplierName,
          totalComparisons: 1,
          anomalyCount: docAnomalies,
          exposureItems: [{ currency: c.currency, exposure: c.summary.price_exposure }],
          latestId: c.comparison_id,
        });
      }
    }

    const totalExposureAgg = aggregateCurrencyExposures(exposureItems);
    const anomalyChartData: AnomalyBreakdownDatum[] = Array.from(anomalyCounts.entries())
      .map(([code, count]) => ({
        code,
        label: getAnomalyLabel(code),
        count,
        tone: (
          code === "PRICE_MISMATCH" || code === "MISSING_LINE" || code === "EXTRA_LINE"
            ? "danger"
            : code === "DELIVERY_DELAY" || code === "UNIT_MISMATCH" || code === "FIELD_REVIEW_REQUIRED"
              ? "warning"
              : "brand"
        ) as AnomalyBreakdownDatum["tone"],
      }))
      .sort((a, b) => b.count - a.count);

    const topSuppliers = Array.from(supplierStats.values())
      .filter((s) => s.anomalyCount > 0)
      .sort((a, b) => b.anomalyCount - a.anomalyCount)
      .slice(0, 5)
      .map((s) => {
        const agg = aggregateCurrencyExposures(s.exposureItems);
        return {
          name: s.name,
          totalComparisons: s.totalComparisons,
          anomalyCount: s.anomalyCount,
          mixed: agg.mixed,
          currency: agg.currency,
          amount: agg.amount,
          latestId: s.latestId,
        };
      });

    return {
      total,
      matched,
      discrepancy,
      review,
      pendingReview: null as number | null,
      confirmedByHuman: null as number | null,
      exposureMixed: totalExposureAgg.mixed,
      exposureCurrency: totalExposureAgg.currency,
      exposureAmount: totalExposureAgg.amount,
      excludedNullCount: totalExposureAgg.excludedNullCount,
      anomalyChartData,
      topSuppliers,
      latestRows: activeComparisons.slice(0, 6).map((rec) => ({
        comparison_id: rec.data.comparison_id,
        purchase_order_number: rec.data.purchase_order_number,
        confirmation_number: rec.data.confirmation_number,
        supplier_name: rec.data.supplier_name,
        status: rec.data.status,
        total_lines: rec.data.summary.total_lines,
        discrepancy_lines: rec.data.summary.discrepancy_lines,
        review_lines: rec.data.summary.review_lines,
        price_exposure: rec.data.summary.price_exposure,
        currency: rec.data.currency,
        createdAt: rec.createdAt,
      })),
    };
  }, [useServer, serverData, activeComparisons]);

  const isSingleEur = !metrics.exposureMixed && (metrics.exposureCurrency ?? "EUR").toUpperCase() === "EUR";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)]">
            Panoramica operativa
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
            Stato dei confronti tra ordini di acquisto e conferme fornitori.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="md" asChild>
            <Link href="/comparisons">Storico confronti</Link>
          </Button>
          <Button variant="primary" size="md" asChild>
            <Link href="/compare">
              <FileDiff className="h-4 w-4" aria-hidden="true" />
              Nuovo confronto
            </Link>
          </Button>
        </div>
      </div>

      {mode === "demo" ? (
        <DemoDataNotice detail="I KPI, lo storico confronti e i fornitori riportati in questa panoramica appartengono al dataset sintetico dimostrativo (incluso lo scenario PO-2026-001)." />
      ) : backendHealth.state === "offline" ? (
        <BackendOfflinePanel
          title={`Backend locale non connesso (${mode === "pilot" ? "Modalità Pilot" : "Modalità Live Locale"})`}
          description="La dashboard è collegata al backend API v1 sulla porta 18311, ma il servizio non risponde. Avvia il backend locale oppure seleziona la Modalità Demo per esplorare i dati dimostrativi."
        />
      ) : mode === "pilot" ? (
        <Alert variant="info" title="Modalità Pilot attiva — Dati reali cifrati in SQLite">
          I KPI provengono direttamente dallo storico persistito lato server. La conferma finale
          resta sempre manuale; nessuna modifica viene inviata automaticamente a sistemi ERP.
        </Alert>
      ) : null}

      {/* KPI Strip */}
      <section
        aria-label="Indicatori principali"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5"
      >
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-secondary)]">
              <span>Confronti effettuati</span>
              <FileStack className="h-4 w-4 text-[var(--color-ink-muted)]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-ink-primary)]">
              {metrics.total}
            </p>
            <p className="mt-1 text-[11px] text-[var(--color-ink-secondary)]">
              {mode === "demo"
                ? "Dataset dimostrativo"
                : useServer
                  ? `Database cifrato (${metrics.confirmedByHuman ?? 0} confermati)`
                  : serverLoading
                    ? "Caricamento..."
                    : "Sessione locale live"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-secondary)]">
              <span>Documenti conformi</span>
              <CheckCircle2 className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-success-fg)]">
              {metrics.matched}
            </p>
            <p className="mt-1 text-[11px] text-[var(--color-ink-secondary)]">
              Nessuna variazione rilevata
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-secondary)]">
              <span>Documenti con anomalie</span>
              <AlertTriangle className="h-4 w-4 text-[var(--color-danger)]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-danger-fg)]">
              {metrics.discrepancy}
            </p>
            <p className="mt-1 text-[11px] text-[var(--color-ink-secondary)]">
              Scostamenti da contestare o confermare
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-secondary)]">
              <span>Documenti da verificare</span>
              <Eye className="h-4 w-4 text-[var(--color-warning)]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-warning-fg)]">
              {metrics.review}
            </p>
            <p className="mt-1 text-[11px] text-[var(--color-ink-secondary)]">
              {metrics.pendingReview !== null
                ? `${metrics.pendingReview} in attesa revisione umana`
                : "Campi ambigui o UoM da chiarire"}
            </p>
          </CardContent>
        </Card>

        <Card className="col-span-2 lg:col-span-1">
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-secondary)]">
              <span>Esposizione variazioni prezzo</span>
              {isSingleEur ? (
                <Euro className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
              ) : (
                <Banknote className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
              )}
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-ink-primary)]">
              {metrics.exposureMixed
                ? "Multi-valuta / ND"
                : formatExactMoney(metrics.exposureAmount, metrics.exposureCurrency)}
            </p>
            <p className="mt-1 text-[11px] text-[var(--color-ink-secondary)]">
              {metrics.exposureMixed
                ? "Valute miste o non definite"
                : metrics.excludedNullCount > 0
                  ? `Incrementi rilevati (${metrics.excludedNullCount} non calc.)`
                  : "Incrementi rilevati da verificare"}
            </p>
          </CardContent>
        </Card>
      </section>

      {metrics.total === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border-default)] bg-[var(--color-canvas)] text-[var(--color-ink-secondary)]">
              <FileDiff className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-[var(--color-ink-primary)]">
              {isBackendMode
                ? "Nessun confronto salvato nel database locale"
                : "Nessun confronto presente"}
            </h2>
            <p className="max-w-md text-xs leading-5 text-[var(--color-ink-secondary)]">
              Carica un ordine di acquisto e una conferma del fornitore per avviare la prima analisi
              reale tramite il backend locale.
            </p>
            <Button variant="primary" size="md" asChild className="mt-1">
              <Link href="/compare">
                Avvia un nuovo confronto
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-12">
          <Card className="xl:col-span-7 flex flex-col justify-between overflow-hidden">
            <div>
              <CardHeader className="flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle>Ultimi confronti</CardTitle>
                  <CardDescription>
                    Seleziona un documento per aprire il confronto riga per riga.
                  </CardDescription>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/comparisons">
                    Vedi tutti
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </CardHeader>
              <div className="overflow-x-auto table-scroll">
                <table className="w-full min-w-[490px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--color-border-default)] bg-[var(--color-canvas)]/70 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)]">
                      <th className="px-3 py-2.5">Ordine / Conf.</th>
                      <th className="px-2.5 py-2.5">Fornitore</th>
                      <th className="px-2.5 py-2.5">Stato</th>
                      <th className="px-2.5 py-2.5 text-right">Righe</th>
                      <th className="px-3 py-2.5 text-right">Esp. prezzo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border-subtle)]">
                    {metrics.latestRows.map((c) => (
                      <tr
                        key={c.comparison_id}
                        className="transition-colors hover:bg-[var(--color-surface-hover)]"
                      >
                        <td className="px-3 py-3 whitespace-nowrap">
                          <Link
                            href={`/comparisons/${c.comparison_id}`}
                            className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--color-ink-primary)] hover:text-[var(--color-brand)]"
                          >
                            {c.purchase_order_number ?? "PO ND"}
                            <ArrowUpRight className="h-3 w-3 text-[var(--color-brand)]" aria-hidden="true" />
                          </Link>
                          <div
                            className="font-mono text-[11px] text-[var(--color-ink-secondary)]"
                            title={formatDateTime(c.createdAt)}
                          >
                            {c.confirmation_number ?? "CO ND"}
                          </div>
                        </td>
                        <td
                          className="px-2.5 py-3 font-medium text-[var(--color-ink-primary)] max-w-[130px] truncate"
                          title={c.supplier_name ?? "Non indicato"}
                        >
                          {c.supplier_name ?? "Non indicato"}
                        </td>
                        <td className="px-2.5 py-3 whitespace-nowrap">
                          <StatusBadge status={c.status} scope="document" />
                        </td>
                        <td className="px-2.5 py-3 text-right tabular-nums whitespace-nowrap text-[var(--color-ink-secondary)]">
                          <span className="font-medium text-[var(--color-ink-primary)]">
                            {c.total_lines}
                          </span>
                          {c.discrepancy_lines > 0 ? (
                            <span className="ml-1 text-[var(--color-danger-fg)]">
                              ({c.discrepancy_lines} an.)
                            </span>
                          ) : c.review_lines > 0 ? (
                            <span className="ml-1 text-[var(--color-warning-fg)]">
                              ({c.review_lines} ver.)
                            </span>
                          ) : null}
                        </td>
                        <td className="px-3 py-3 text-right font-mono font-medium tabular-nums whitespace-nowrap text-[var(--color-ink-primary)]">
                          {c.price_exposure === null
                            ? "Non calc."
                            : formatExactMoney(c.price_exposure, c.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] bg-[var(--color-canvas)]/60 px-4 py-3 text-xs text-[var(--color-ink-secondary)]">
              {mode === "demo" ? (
                <>
                  <span>Scenari rapidi:</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href="/comparisons/cmp_001" className="font-mono font-medium text-[var(--color-brand)] hover:underline">
                      PO-2026-001 (Anomalie)
                    </Link>
                    <span aria-hidden="true">·</span>
                    <Link href="/comparisons/cmp_002" className="font-mono font-medium text-[var(--color-brand)] hover:underline">
                      PO-2026-002 (Conforme)
                    </Link>
                    <span aria-hidden="true">·</span>
                    <Link href="/comparisons/cmp_003" className="font-mono font-medium text-[var(--color-brand)] hover:underline">
                      PO-2026-003 (Verifica)
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <span>
                    {useServer
                      ? `Dati persistenti letti da SQLite cifrato (${metrics.total} record totali).`
                      : "Riepilogo sessione locale browser."}
                  </span>
                  <Link href="/compare" className="font-medium text-[var(--color-brand)] hover:underline">
                    Esegui nuovo confronto
                  </Link>
                </>
              )}
            </div>
          </Card>

          <div className="space-y-6 xl:col-span-5">
            <Card>
              <CardHeader>
                <CardTitle>Anomalie per tipologia</CardTitle>
                <CardDescription>
                  Frequenza delle difformità rilevate nei documenti analizzati.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AnomalyBreakdownChart data={metrics.anomalyChartData} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex-row items-center justify-between gap-2">
                <div>
                  <CardTitle>Fornitori con maggiore frequenza di anomalie</CardTitle>
                  <CardDescription>
                    Ordinati per numero di eccezioni rilevate sulle conferme.
                  </CardDescription>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/suppliers">Fornitori</Link>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                {metrics.topSuppliers.length === 0 ? (
                  <p className="p-5 text-xs text-[var(--color-ink-secondary)]">
                    Nessun fornitore con anomalie attive.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--color-border-subtle)]">
                    {metrics.topSuppliers.map((sup) => (
                      <li
                        key={sup.name}
                        className="flex items-center justify-between gap-3 px-5 py-3 text-xs hover:bg-[var(--color-surface-hover)]"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-[var(--color-ink-primary)]">
                            {sup.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[var(--color-ink-secondary)] tabular-nums">
                            {sup.totalComparisons}{" "}
                            {sup.totalComparisons === 1 ? "confronto" : "confronti"} · Esp. prezzo{" "}
                            {sup.mixed
                              ? "Multi-valuta / ND"
                              : formatExactMoney(sup.amount, sup.currency)}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="rounded-md border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--color-danger-fg)]">
                            {sup.anomalyCount} anom.
                          </span>
                          <Link
                            href={`/comparisons/${sup.latestId}`}
                            className="font-medium text-[var(--color-brand)] hover:underline"
                          >
                            Ultimo
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
