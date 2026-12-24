"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Download, FileSpreadsheet } from "lucide-react";
import { BackendOfflinePanel } from "@/components/compare/backend-offline-panel";
import {
  AnomalyBreakdownChart,
  type AnomalyBreakdownDatum,
} from "@/components/dashboard/anomaly-breakdown-chart";
import { DemoDataNotice } from "@/components/status/demo-data-notice";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { procurementApi } from "@/lib/api/client";
import {
  aggregateCurrencyExposures,
  csvSafeCell,
  formatExactMoney,
  getAnomalyLabel,
} from "@/lib/presentation/formatters";
import { useApp } from "@/lib/state/app-context";
import type { ComparisonListResponse } from "@/lib/types/api";

export default function ReportsPage() {
  const { mode, isBackendMode, backendHealth, authState, apiBaseUrl, activeComparisons, dataRevision } =
    useApp();
  const [csvFeedback, setCsvFeedback] = useState<string | null>(null);
  const [serverData, setServerData] = useState<ComparisonListResponse | null>(null);

  useEffect(() => {
    if (!isBackendMode || backendHealth.state !== "online" || authState === "unauthenticated") {
      setServerData(null);
      return;
    }
    let cancelled = false;
    procurementApi
      .listComparisons({ page: 1, pageSize: 100 }, apiBaseUrl)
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

  const report = useMemo(() => {
    if (useServer && serverData) {
      const s = serverData.stats;
      const currs = Object.keys(s.exposures_by_currency);
      const mixed = currs.length > 1;
      const singleCurrency = currs.length === 1 ? currs[0]! : null;
      const singleAmount = singleCurrency ? s.exposures_by_currency[singleCurrency]! : null;
      const chartData: AnomalyBreakdownDatum[] = Object.entries(s.anomalies_by_code)
        .map(([code, count]) => ({
          code,
          label: getAnomalyLabel(code),
          count,
          tone: (
            code === "PRICE_MISMATCH" || code === "MISSING_LINE" || code === "EXTRA_LINE"
              ? "danger"
              : code === "DELIVERY_DELAY" || code === "UNIT_MISMATCH"
                ? "warning"
                : "brand"
          ) as AnomalyBreakdownDatum["tone"],
        }))
        .sort((a, b) => b.count - a.count);

      return {
        totalDocs: s.total_comparisons,
        totalLines: s.total_lines,
        matchedLines: s.matched_lines,
        discrepancyLines: s.discrepancy_lines,
        reviewLines: s.review_lines,
        mixed,
        currency: singleCurrency,
        amount: singleAmount,
        chartData,
        latestId: serverData.items[0]?.comparison_id ?? null,
      };
    }

    const totalDocs = activeComparisons.length;
    let totalLines = 0;
    let matchedLines = 0;
    let discrepancyLines = 0;
    let reviewLines = 0;
    const exposureItems: { currency: string | null; exposure: string | null }[] = [];
    const byAnomalyCode = new Map<string, number>();

    for (const rec of activeComparisons) {
      const s = rec.data.summary;
      totalLines += s.total_lines;
      matchedLines += s.matched_lines;
      discrepancyLines += s.discrepancy_lines;
      reviewLines += s.review_lines;
      exposureItems.push({ currency: rec.data.currency, exposure: s.price_exposure });
      for (const a of rec.data.document_anomalies ?? []) {
        byAnomalyCode.set(a.code, (byAnomalyCode.get(a.code) ?? 0) + 1);
      }
      for (const line of rec.data.lines) {
        for (const a of line.anomalies) {
          byAnomalyCode.set(a.code, (byAnomalyCode.get(a.code) ?? 0) + 1);
        }
      }
    }

    const totalExposureAgg = aggregateCurrencyExposures(exposureItems);
    const chartData: AnomalyBreakdownDatum[] = Array.from(byAnomalyCode.entries())
      .map(([code, count]) => ({
        code,
        label: getAnomalyLabel(code),
        count,
        tone: (
          code === "PRICE_MISMATCH" || code === "MISSING_LINE" || code === "EXTRA_LINE"
            ? "danger"
            : code === "DELIVERY_DELAY" || code === "UNIT_MISMATCH"
              ? "warning"
              : "brand"
        ) as AnomalyBreakdownDatum["tone"],
      }))
      .sort((a, b) => b.count - a.count);

    return {
      totalDocs,
      totalLines,
      matchedLines,
      discrepancyLines,
      reviewLines,
      mixed: totalExposureAgg.mixed,
      currency: totalExposureAgg.currency,
      amount: totalExposureAgg.amount,
      chartData,
      latestId: activeComparisons[0]?.data.comparison_id ?? null,
    };
  }, [useServer, serverData, activeComparisons]);

  const handleDownloadCsvSummary = () => {
    const header = [
      "comparison_id",
      "source",
      "purchase_order_number",
      "confirmation_number",
      "supplier_name",
      "status",
      "review_status",
      "total_lines",
      "matched_lines",
      "discrepancy_lines",
      "review_lines",
      "price_exposure",
      "currency",
    ];

    const rows =
      useServer && serverData
        ? serverData.items.map((c) =>
            [
              csvSafeCell(c.comparison_id),
              csvSafeCell(c.source_mode),
              csvSafeCell(c.purchase_order_number),
              csvSafeCell(c.confirmation_number),
              csvSafeCell(c.supplier_name),
              csvSafeCell(c.status),
              csvSafeCell(c.review_status),
              csvSafeCell(c.summary.total_lines),
              csvSafeCell(c.summary.matched_lines),
              csvSafeCell(c.summary.discrepancy_lines),
              csvSafeCell(c.summary.review_lines),
              csvSafeCell(c.summary.price_exposure),
              csvSafeCell(c.currency),
            ].join(",")
          )
        : activeComparisons.map((rec) => {
            const c = rec.data;
            return [
              csvSafeCell(c.comparison_id),
              csvSafeCell(rec.source),
              csvSafeCell(c.purchase_order_number),
              csvSafeCell(c.confirmation_number),
              csvSafeCell(c.supplier_name),
              csvSafeCell(c.status),
              csvSafeCell("DEMO"),
              csvSafeCell(c.summary.total_lines),
              csvSafeCell(c.summary.matched_lines),
              csvSafeCell(c.summary.discrepancy_lines),
              csvSafeCell(c.summary.review_lines),
              csvSafeCell(c.summary.price_exposure),
              csvSafeCell(c.currency),
            ].join(",");
          });

    const csvContent = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `revora-report-${mode}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setCsvFeedback(
      `Prospetto CSV protetto da formula injection (${rows.length} confronti · origine: ${mode === "demo" ? "dati dimostrativi" : "SQLite locale"}).`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)]">
            Report operativi
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
            Sintesi aggregata di righe controllate, tipologie di scostamento ed esposizione da
            verificare.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="md"
          disabled={report.totalDocs === 0}
          onClick={handleDownloadCsvSummary}
          data-testid="export-csv-summary-btn"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Esporta riepilogo CSV
        </Button>
      </div>

      {mode === "demo" ? (
        <DemoDataNotice detail="I grafici e i totali riportati in questa pagina aggregano esclusivamente il dataset dimostrativo locale." />
      ) : (
        <div className="space-y-3">
          {backendHealth.state === "offline" ? (
            <BackendOfflinePanel title="Backend offline — impossibile caricare i report reali" />
          ) : null}
          <Alert variant="info" title={useServer ? "Aggregazione reale da SQLite cifrato" : "Aggregazione sessione browser"}>
            {useServer
              ? "I totali riflettono tutti i confronti reali persistiti nel database locale (esportazione CSV limitata alle ultime 100 righe per questa vista; usa /comparisons per filtri completi)."
              : "I report riflettono la sessione corrente."}
          </Alert>
        </div>
      )}

      {csvFeedback ? (
        <Alert variant="success" title="Esportazione locale completata">
          {csvFeedback}
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-[var(--color-ink-secondary)]">
              Righe analizzate totali
            </p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-ink-primary)]">
              {report.totalLines}
            </p>
            <p className="mt-1 text-[11px] text-[var(--color-ink-secondary)]">
              Su {report.totalDocs} confronti
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-[var(--color-ink-secondary)]">Righe conformi</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-success-fg)]">
              {report.matchedLines}
            </p>
            <p className="mt-1 text-[11px] tabular-nums text-[var(--color-ink-secondary)]">
              {report.totalLines > 0
                ? `${Math.round((report.matchedLines / report.totalLines) * 100)}% del totale righe`
                : "—"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-[var(--color-ink-secondary)]">
              Righe con anomalie / da verificare
            </p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-danger-fg)]">
              {report.discrepancyLines + report.reviewLines}
            </p>
            <p className="mt-1 text-[11px] tabular-nums text-[var(--color-ink-secondary)]">
              {report.discrepancyLines} anomalie · {report.reviewLines} da verificare
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-[var(--color-ink-secondary)]">
              Esposizione variazioni prezzo
            </p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-ink-primary)]">
              {report.mixed
                ? "Multi-valuta / ND"
                : formatExactMoney(report.amount, report.currency)}
            </p>
            <p className="mt-1 text-[11px] text-[var(--color-ink-secondary)]">
              {report.mixed
                ? "Valute miste o non definite: evitare somma diretta"
                : "Somma esatta stringhe decimali (esclusi casi non calcolabili)"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Distribuzione anomalie per categoria</CardTitle>
            <CardDescription>
              Conteggio delle singole difformità classificate su tutte le righe.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnomalyBreakdownChart data={report.chartData} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-6 overflow-hidden">
          <CardHeader>
            <CardTitle>Dettaglio numerico per tipologia</CardTitle>
            <CardDescription>
              Tabella accessibile di supporto per l&apos;analisi amministrativa.
            </CardDescription>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--color-border-default)] bg-[var(--color-canvas)]/70 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)]">
                  <th className="px-4 py-2.5">Tipologia anomalia</th>
                  <th className="px-4 py-2.5">Codice API</th>
                  <th className="px-4 py-2.5 text-right">Occorrenze</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-subtle)] bg-[var(--color-surface)]">
                {report.chartData.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-[var(--color-ink-secondary)]">
                      Nessuna anomalia da aggregare.
                    </td>
                  </tr>
                ) : (
                  report.chartData.map((row) => (
                    <tr key={row.code}>
                      <td className="px-4 py-2.5 font-medium text-[var(--color-ink-primary)]">
                        {row.label}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-[var(--color-ink-secondary)]">
                        {row.code}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--color-ink-primary)]">
                        {row.count}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border-default)] bg-[var(--color-canvas)] text-[var(--color-brand)]">
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--color-ink-primary)]">
                Esportazione Excel (.xlsx) per singolo confronto
              </h2>
              <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)]">
                Apri un confronto specifico per scaricare il prospetto Excel completo tramite
                l&apos;endpoint backend <code className="font-mono">/api/v1/comparisons/&#123;id&#125;/export.xlsx</code>.
              </p>
            </div>
          </div>
          {mode === "demo" ? (
            <Button variant="outline" size="sm" asChild>
              <Link href="/comparisons/cmp_001">Apri PO-2026-001</Link>
            </Button>
          ) : report.latestId ? (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/comparisons/${report.latestId}`}>
                Apri ultimo confronto reale
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link href="/compare">Avvia nuovo confronto</Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
