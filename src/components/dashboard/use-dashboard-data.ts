"use client";

import { useEffect, useMemo, useState } from "react";
import type { AnomalyBreakdownDatum } from "@/components/dashboard/anomaly-breakdown-chart";
import { procurementApi } from "@/lib/api/client";
import { DEMO_REVIEW_EVENTS, type DemoReviewEvent } from "@/lib/fixtures/demo-review-activity";
import { aggregateCurrencyExposures, getAnomalyLabel } from "@/lib/presentation/formatters";
import {
  compareReviewPriority,
  getReviewBreakdownFromServerStats,
  getReviewBreakdownLocal,
  isOpenForReview,
  resolveReviewDecision,
  type ReviewDecisionBreakdown,
} from "@/lib/presentation/review-state";
import { useApp } from "@/lib/state/app-context";
import type {
  AnomalySeverity,
  ComparisonListResponse,
  ComparisonStatus,
  KnownAnomalyCode,
  ReviewDecision,
} from "@/lib/types/api";

export interface DashboardRow {
  comparison_id: string;
  purchase_order_number: string | null;
  confirmation_number: string | null;
  supplier_name: string | null;
  status: ComparisonStatus;
  review_status: ReviewDecision | null;
  total_lines: number;
  discrepancy_lines: number;
  review_lines: number;
  price_exposure: string | null;
  currency: string | null;
  createdAt: string | null;
}

export interface SupplierPerf {
  name: string;
  comparisons: number;
  anomalies: number;
  /** Share of matched lines (0-100). Null when line-level data isn't available. */
  conformity: number | null;
  latestId: string | null;
}

export interface PriceVariation {
  comparisonId: string;
  purchaseOrderNumber: string | null;
  confirmationNumber: string | null;
  sku: string;
  description: string | null;
  supplier: string | null;
  expected: string | null;
  actual: string | null;
  unitDelta: string | null;
  unit: string | null;
  quantity: string | null;
  percent: number | null;
  currency: string | null;
}

export interface ActivityEvent {
  id: string;
  comparisonId: string;
  at: string;
  actor: string;
  kind: DemoReviewEvent["kind"];
  decision?: ReviewDecision;
  detail: string;
  label: string;
}

export const SEVERITY_ORDER: AnomalySeverity[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO"];

function toneFor(code: string): AnomalyBreakdownDatum["tone"] {
  if (code === "PRICE_MISMATCH" || code === "MISSING_LINE" || code === "EXTRA_LINE") return "danger";
  if (code === "DELIVERY_DELAY" || code === "UNIT_MISMATCH" || code === "FIELD_REVIEW_REQUIRED") return "warning";
  return "brand";
}

function toChart(counts: Iterable<[string, number]>): AnomalyBreakdownDatum[] {
  return Array.from(counts)
    .map(([code, count]) => ({
      code,
      label: getAnomalyLabel(code as KnownAnomalyCode),
      count,
      tone: toneFor(code),
    }))
    .sort((a, b) => b.count - a.count);
}

export function useDashboardData() {
  const { mode, isBackendMode, backendHealth, authState, apiBaseUrl, activeComparisons, dataRevision } = useApp();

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
      .listComparisons({ page: 1, pageSize: 25, sortBy: "created_at", sortDir: "desc" }, apiBaseUrl)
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
      const singleCurrency = currencies.length === 1 ? currencies[0]! : null;
      const reviewBreakdown = getReviewBreakdownFromServerStats(s);
      const allRows = serverData.items.map<DashboardRow>((item) => ({
        comparison_id: item.comparison_id,
        purchase_order_number: item.purchase_order_number,
        confirmation_number: item.confirmation_number,
        supplier_name: item.supplier_name,
        status: item.status,
        review_status: item.review_status,
        total_lines: item.summary.total_lines,
        discrepancy_lines: item.summary.discrepancy_lines,
        review_lines: item.summary.review_lines,
        price_exposure: item.summary.price_exposure,
        currency: item.currency,
        createdAt: item.created_at,
      }));

      return {
        total: s.total_comparisons,
        matched: s.matched,
        discrepancy: s.discrepancy,
        review: s.review_required,
        openReviewCount: reviewBreakdown.open,
        reviewBreakdown,
        pendingReview: reviewBreakdown.pending as number | null,
        confirmedByHuman: reviewBreakdown.confirmed as number | null,
        exposureMixed: currencies.length > 1,
        exposureCurrency: singleCurrency,
        exposureAmount: singleCurrency ? s.exposures_by_currency[singleCurrency]! : null,
        excludedNullCount: s.uncalculable_exposures,
        anomalyChartData: toChart(Object.entries(s.anomalies_by_code)),
        severityCounts: null as Record<AnomalySeverity, number> | null,
        suppliers: s.suppliers
          .slice()
          .sort((a, b) => b.total_anomalies - a.total_anomalies)
          .slice(0, 6)
          .map<SupplierPerf>((sup) => ({
            name: sup.supplier_name,
            comparisons: sup.comparisons,
            anomalies: sup.total_anomalies,
            conformity: null,
            latestId: sup.last_comparison_id,
          })),
        priceVariations: [] as PriceVariation[],
        allRows,
        rows: allRows.slice(0, 8),
      };
    }

    let matched = 0;
    let discrepancy = 0;
    let review = 0;
    const exposureItems: { currency: string | null; exposure: string | null }[] = [];
    const anomalyCounts = new Map<string, number>();
    const severityCounts = Object.fromEntries(SEVERITY_ORDER.map((s) => [s, 0])) as Record<AnomalySeverity, number>;
    const supplierMap = new Map<string, SupplierPerf & { lines: number; matchedLines: number }>();
    const priceVariations: PriceVariation[] = [];

    for (const rec of activeComparisons) {
      const c = rec.data;
      if (c.status === "MATCH") matched += 1;
      if (c.status === "DISCREPANCY") discrepancy += 1;
      if (c.status === "REVIEW_REQUIRED") review += 1;
      exposureItems.push({ currency: c.currency, exposure: c.summary.price_exposure });

      let docAnomalies = 0;
      const allAnomalies = [...(c.document_anomalies ?? []), ...c.lines.flatMap((l) => l.anomalies)];
      for (const anom of allAnomalies) {
        docAnomalies += 1;
        anomalyCounts.set(anom.code, (anomalyCounts.get(anom.code) ?? 0) + 1);
        if (anom.severity in severityCounts) severityCounts[anom.severity] += 1;
      }

      for (const line of c.lines) {
        const priceAnom = line.anomalies.find((a) => a.code === "PRICE_MISMATCH");
        if (!priceAnom) continue;
        const exp = Number(priceAnom.expected);
        const act = Number(priceAnom.actual);
        const pct =
          line.measures?.price_delta_percent ??
          (priceAnom.expected && priceAnom.actual && Number.isFinite(exp) && Number.isFinite(act) && exp !== 0
            ? String(((act - exp) / exp) * 100)
            : null);
        priceVariations.push({
          comparisonId: c.comparison_id,
          purchaseOrderNumber: c.purchase_order_number,
          confirmationNumber: c.confirmation_number,
          sku: line.sku ?? line.ordered?.sku ?? "—",
          description: line.description,
          supplier: c.supplier_name,
          expected: priceAnom.expected,
          actual: priceAnom.actual,
          unitDelta: priceAnom.delta ?? line.measures?.unit_price_delta ?? null,
          unit: line.ordered?.unit ?? line.confirmed?.unit ?? null,
          quantity: line.confirmed?.quantity ?? line.ordered?.quantity ?? null,
          percent: pct != null && Number.isFinite(Number(pct)) ? Number(pct) : null,
          currency: c.currency,
        });
      }

      const name = c.supplier_name ?? "Fornitore non indicato";
      const prev = supplierMap.get(name);
      if (prev) {
        prev.comparisons += 1;
        prev.anomalies += docAnomalies;
        prev.lines += c.summary.total_lines;
        prev.matchedLines += c.summary.matched_lines;
      } else {
        supplierMap.set(name, {
          name,
          comparisons: 1,
          anomalies: docAnomalies,
          conformity: null,
          latestId: c.comparison_id,
          lines: c.summary.total_lines,
          matchedLines: c.summary.matched_lines,
        });
      }
    }

    const agg = aggregateCurrencyExposures(exposureItems);
    const reviewBreakdown: ReviewDecisionBreakdown = getReviewBreakdownLocal(activeComparisons, mode);

    const allRows = activeComparisons.map<DashboardRow>((rec) => ({
      comparison_id: rec.data.comparison_id,
      purchase_order_number: rec.data.purchase_order_number,
      confirmation_number: rec.data.confirmation_number,
      supplier_name: rec.data.supplier_name,
      status: rec.data.status,
      review_status: resolveReviewDecision(rec.data.comparison_id, mode, null),
      total_lines: rec.data.summary.total_lines,
      discrepancy_lines: rec.data.summary.discrepancy_lines,
      review_lines: rec.data.summary.review_lines,
      price_exposure: rec.data.summary.price_exposure,
      currency: rec.data.currency,
      createdAt: rec.createdAt,
    }));

    return {
      total: activeComparisons.length,
      matched,
      discrepancy,
      review,
      openReviewCount: reviewBreakdown.open,
      reviewBreakdown,
      pendingReview: mode === "demo" ? reviewBreakdown.pending : (null as number | null),
      confirmedByHuman: mode === "demo" ? reviewBreakdown.confirmed : (null as number | null),
      exposureMixed: agg.mixed,
      exposureCurrency: agg.currency,
      exposureAmount: agg.amount,
      excludedNullCount: agg.excludedNullCount,
      anomalyChartData: toChart(anomalyCounts.entries()),
      severityCounts: severityCounts as Record<AnomalySeverity, number> | null,
      suppliers: Array.from(supplierMap.values())
        .map<SupplierPerf>(({ lines, matchedLines, ...rest }) => ({
          ...rest,
          conformity: lines > 0 ? Math.round((matchedLines / lines) * 100) : null,
        }))
        .sort((a, b) => (a.conformity ?? 101) - (b.conformity ?? 101))
        .slice(0, 6),
      priceVariations: priceVariations
        .sort((a, b) => Math.abs(b.percent ?? 0) - Math.abs(a.percent ?? 0))
        .slice(0, 6),
      allRows,
      rows: allRows.slice(0, 8),
    };
  }, [useServer, serverData, activeComparisons, mode]);

  const activity = useMemo<ActivityEvent[]>(() => {
    const byId = new Map(metrics.allRows.map((r) => [r.comparison_id, r]));
    const labelFor = (id: string) => {
      const r = byId.get(id);
      return r ? `${r.purchase_order_number ?? "—"} / ${r.confirmation_number ?? "—"}` : id;
    };
    if (mode === "demo") {
      const known = new Set(activeComparisons.map((r) => r.data.comparison_id));
      return DEMO_REVIEW_EVENTS.filter((e) => known.has(e.comparisonId))
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 6)
        .map((e) => ({ ...e, label: labelFor(e.comparisonId) }));
    }
    return metrics.rows
      .filter((r) => r.createdAt)
      .slice(0, 6)
      .map((r) => ({
        id: `cmp-${r.comparison_id}`,
        comparisonId: r.comparison_id,
        at: r.createdAt!,
        actor: "Sistema",
        kind: "COMPARED" as const,
        detail: `${r.discrepancy_lines + r.review_lines} righe da attenzionare su ${r.total_lines}.`,
        label: labelFor(r.comparison_id),
      }));
  }, [metrics.allRows, metrics.rows, mode, activeComparisons]);

  const reviewQueue = useMemo(
    () =>
      metrics.allRows
        .filter((r) => isOpenForReview(r))
        .slice()
        .sort(compareReviewPriority)
        .slice(0, 5),
    [metrics.allRows]
  );

  return { mode, backendHealth, serverLoading, useServer, metrics, activity, reviewQueue };
}
