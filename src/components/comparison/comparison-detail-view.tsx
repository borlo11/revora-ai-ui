"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileDiff,
  Layers,
  Loader2,
  Server,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { ComparisonLinesTable } from "@/components/comparison/comparison-lines-table";
import { LineInspectorDrawer } from "@/components/comparison/line-inspector-drawer";
import { ReviewDecisionTag } from "@/components/dashboard/review-decision-tag";
import { DemoDataNotice } from "@/components/status/demo-data-notice";
import { SeverityBadge, StatusBadge } from "@/components/status/status-badge";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { procurementApi, ProcurementApiError } from "@/lib/api/client";
import {
  formatDateTime,
  formatExactMoney,
  getAnomalyLabel,
  getFieldLabel,
  REVIEW_STATUS_LABELS,
  sanitizeDownloadFilename,
} from "@/lib/presentation/formatters";
import { resolveReviewDecision } from "@/lib/presentation/review-state";
import { useApp } from "@/lib/state/app-context";
import type {
  ComparisonLine,
  ComparisonResponse,
  ComparisonReviewMetadata,
  ReviewDecision,
} from "@/lib/types/api";

interface ComparisonDetailViewProps {
  comparison: ComparisonResponse;
  source: "demo" | "live";
}

export function ComparisonDetailView({ comparison, source }: ComparisonDetailViewProps) {
  const router = useRouter();
  const { apiBaseUrl, mode, authUser, removeLiveComparisonLocal } = useApp();
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const exportingRef = useRef(false);
  const [reviewMeta, setReviewMeta] = useState<ComparisonReviewMetadata | null>(null);
  const [reviewDecision, setReviewDecision] = useState<ReviewDecision>("PENDING");
  const [reviewNote, setReviewNote] = useState("");
  const [savingReview, setSavingReview] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<{
    variant: "success" | "danger";
    message: string;
  } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<{
    variant: "info" | "success" | "warning" | "danger";
    title: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (source !== "live") {
      setReviewMeta(null);
      return;
    }
    let cancelled = false;
    procurementApi
      .getComparisonReview(comparison.comparison_id, apiBaseUrl)
      .then((res) => {
        if (cancelled || !res) return;
        setReviewMeta(res);
        setReviewDecision(res.review_status);
        setReviewNote(res.review_note ?? "");
      })
      .catch(() => {
        // Older 0.2.x backend or unavailable metadata
      });
    return () => {
      cancelled = true;
    };
  }, [source, comparison.comparison_id, apiBaseUrl]);

  const handleSaveReview = async (decision: ReviewDecision) => {
    setSavingReview(true);
    setReviewFeedback(null);
    try {
      const updated = await procurementApi.updateComparisonReview(
        comparison.comparison_id,
        decision,
        reviewNote,
        apiBaseUrl
      );
      setReviewMeta(updated);
      setReviewDecision(updated.review_status);
      setReviewFeedback({
        variant: "success",
        message: `Revisione umana registrata: ${REVIEW_STATUS_LABELS[updated.review_status] ?? updated.review_status}. Nessuna modifica inviata a ERP esterni.`,
      });
    } catch (err) {
      setReviewFeedback({
        variant: "danger",
        message:
          err instanceof ProcurementApiError ? err.message : "Impossibile salvare la revisione.",
      });
    } finally {
      setSavingReview(false);
    }
  };

  const handleDeleteComparison = async () => {
    setDeleting(true);
    try {
      await procurementApi.deleteComparison(comparison.comparison_id, apiBaseUrl);
      removeLiveComparisonLocal(comparison.comparison_id);
      router.push("/comparisons");
    } catch (err) {
      setReviewFeedback({
        variant: "danger",
        message:
          err instanceof ProcurementApiError ? err.message : "Eliminazione non riuscita.",
      });
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const poLabel = comparison.purchase_order_number ?? "ND";
  const coLabel = comparison.confirmation_number ?? "ND";
  const supplierLabel = comparison.supplier_name ?? "Non indicato";
  const currencyLabel = comparison.currency ?? "Non definita";
  const documentAnomalies = comparison.document_anomalies ?? [];
  const hasBackendTotals =
    typeof comparison.summary.comparable_lines === "number" ||
    comparison.summary.ordered_net_total !== undefined ||
    comparison.summary.confirmed_net_total !== undefined;

  const selectedIndex = useMemo(
    () => comparison.lines.findIndex((l) => l.id === selectedLineId),
    [comparison.lines, selectedLineId]
  );

  const selectedLine: ComparisonLine | null =
    selectedIndex >= 0 ? (comparison.lines[selectedIndex] ?? null) : null;

  const handleExportExcel = async () => {
    if (exportingRef.current) return;
    setExportFeedback(null);

    if (source === "demo") {
      setExportFeedback({
        variant: "info",
        title: "Esportazione Excel disponibile con backend locale attivo",
        message: `Questo confronto proviene dalle fixture sintetiche della Modalità Demo (${comparison.comparison_id}). Con il backend locale attivo in Modalità Live Locale, questo pulsante scarica il file .xlsx reale da GET /api/v1/comparisons/${comparison.comparison_id}/export.xlsx.`,
      });
      return;
    }

    exportingRef.current = true;
    setIsExporting(true);
    try {
      const fallback = sanitizeDownloadFilename(
        `${poLabel}_${coLabel}_${comparison.comparison_id}.xlsx`,
        `${comparison.comparison_id}.xlsx`
      );
      const { blob, filename } = await procurementApi.downloadExportXlsx(
        comparison.comparison_id,
        apiBaseUrl,
        fallback
      );
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setExportFeedback({
        variant: "success",
        title: "Esportazione Excel completata",
        message: `File ${filename} scaricato dal backend locale (4 fogli: Verifica, Scostamenti, Anomalie, Origini).`,
      });
    } catch (err) {
      const msg =
        err instanceof ProcurementApiError
          ? err.message
          : "Impossibile scaricare il file Excel dal backend locale.";
      setExportFeedback({
        variant: "danger",
        title: "Esportazione non riuscita",
        message: msg,
      });
    } finally {
      exportingRef.current = false;
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/comparisons"
          className="inline-flex min-h-6 items-center gap-1.5 rounded px-1 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Torna allo storico confronti
        </Link>

        <div className="flex items-center gap-3">
          {source === "live" ? (
            <span
              data-testid="live-result-pill"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-brand-border)] bg-[var(--color-brand-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-brand)]"
            >
              <Server className="h-3 w-3" aria-hidden="true" />
              Risultato backend live (persistito)
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--color-ink-secondary)] tabular-nums">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Tempo elaborazione: {comparison.summary.processing_ms} ms
          </span>
        </div>
      </div>

      {/* Document Header */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)]">
                  Ordine <span className="font-mono">{poLabel}</span>
                  <span className="mx-2 text-[var(--color-ink-muted)]">/</span>
                  Conferma <span className="font-mono">{coLabel}</span>
                </h1>
                <StatusBadge status={comparison.status} scope="document" />
                {source === "demo" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border-default)] bg-[var(--color-surface-subtle)] px-2 py-0.5 text-xs">
                    <span className="text-[var(--color-ink-muted)]">Revisione demo:</span>
                    <ReviewDecisionTag
                      decision={resolveReviewDecision(comparison.comparison_id, "demo", null) ?? "PENDING"}
                    />
                  </span>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--color-ink-secondary)]">
                <span>
                  Fornitore:{" "}
                  <strong className="font-semibold text-[var(--color-ink-primary)]">
                    {supplierLabel}
                  </strong>
                </span>
                <span>
                  Valuta:{" "}
                  <strong className="font-mono font-semibold text-[var(--color-ink-primary)]">
                    {currencyLabel}
                  </strong>
                </span>
                <span>
                  ID confronto:{" "}
                  <code className="font-mono text-[11px] text-[var(--color-ink-primary)]">
                    {comparison.comparison_id}
                  </code>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="outline" size="md" asChild>
                <Link href="/compare">
                  <FileDiff className="h-4 w-4" aria-hidden="true" />
                  Nuovo confronto
                </Link>
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                data-testid="export-excel-btn"
                disabled={isExporting}
                onClick={() => void handleExportExcel()}
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Esportazione...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Esporta Excel
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {source === "demo" ? (
        <DemoDataNotice detail="Risultato generato da fixture sintetiche locali in Modalità Demo. Gli importi e le anomalie servono a illustrare il flusso di verifica." />
      ) : mode === "pilot" ? (
        <Alert variant="info" title="Modalità Pilot — Conferma umana obbligatoria">
          Questo esito è un supporto decisionale locale. Nessuna approvazione o variazione ordine
          viene trasmessa automaticamente a ERP o sistemi gestionali.
        </Alert>
      ) : null}

      {/* Human Review & Confirmation Bar (Live / Pilot) */}
      {source === "live" && reviewMeta ? (
        <Card data-testid="human-review-card">
          <CardContent className="space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[var(--color-ink-primary)]">
                  Revisione umana operatore
                </span>
                <Badge
                  data-testid="review-status-badge"
                  variant={
                    reviewDecision === "CONFIRMED"
                      ? "success"
                      : reviewDecision === "DISPUTED"
                        ? "danger"
                        : reviewDecision === "NEEDS_INFO"
                          ? "warning"
                          : "neutral"
                  }
                >
                  {REVIEW_STATUS_LABELS[reviewDecision] ?? reviewDecision}
                </Badge>
              </div>
              {reviewMeta.reviewed_by && reviewMeta.reviewed_at ? (
                <span className="text-[11px] text-[var(--color-ink-secondary)] tabular-nums">
                  Ultimo aggiornamento: <strong>{reviewMeta.reviewed_by}</strong> ·{" "}
                  {formatDateTime(reviewMeta.reviewed_at)}
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
              <input
                type="text"
                data-testid="review-note-input"
                maxLength={1000}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Nota operatore (cifrata a riposo nel database locale, esclusa dall'audit log)..."
                className="h-9 flex-1 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-canvas)] px-3 text-xs text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-brand)] focus:bg-[var(--color-surface)] focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={reviewDecision === "CONFIRMED" ? "primary" : "outline"}
                  data-testid="review-btn-confirm"
                  disabled={savingReview}
                  onClick={() => void handleSaveReview("CONFIRMED")}
                >
                  Conferma esito
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  data-testid="review-btn-dispute"
                  disabled={savingReview}
                  onClick={() => void handleSaveReview("DISPUTED")}
                >
                  Contesta
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  data-testid="review-btn-info"
                  disabled={savingReview}
                  onClick={() => void handleSaveReview("NEEDS_INFO")}
                >
                  Richiedi info
                </Button>
                {authUser?.role === "admin" ? (
                  confirmDelete ? (
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        data-testid="delete-comparison-confirm-btn"
                        disabled={deleting}
                        className="border-[var(--color-danger)] text-[var(--color-danger-fg)]"
                        onClick={() => void handleDeleteComparison()}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {deleting ? "Elimino..." : "Conferma elimina"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setConfirmDelete(false)}
                      >
                        Annulla
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      data-testid="delete-comparison-btn"
                      className="text-[var(--color-danger-fg)]"
                      onClick={() => setConfirmDelete(true)}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Elimina
                    </Button>
                  )
                ) : null}
              </div>
            </div>

            {reviewFeedback ? (
              <p
                className={
                  reviewFeedback.variant === "success"
                    ? "text-xs text-[var(--color-success-fg)]"
                    : "text-xs text-[var(--color-danger-fg)]"
                }
              >
                {reviewFeedback.message}
              </p>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {exportFeedback ? (
        <Alert variant={exportFeedback.variant} title={exportFeedback.title}>
          {exportFeedback.message}
        </Alert>
      ) : null}

      {/* Summary KPI Strip */}
      <section
        aria-label="Riepilogo del confronto"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5"
      >
        <Card>
          <CardContent className="flex h-full flex-col justify-between p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-secondary)]">
              <span>Totale righe</span>
              <Layers className="h-4 w-4 text-[var(--color-ink-muted)]" aria-hidden="true" />
            </div>
            <p
              data-testid="summary-total-lines"
              className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-ink-primary)]"
            >
              {comparison.summary.total_lines}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex h-full flex-col justify-between p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-secondary)]">
              <span>Conformi</span>
              <CheckCircle2 className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
            </div>
            <p
              data-testid="summary-matched-lines"
              className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-success-fg)]"
            >
              {comparison.summary.matched_lines}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex h-full flex-col justify-between p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-secondary)]">
              <span>Con anomalie</span>
              <AlertTriangle className="h-4 w-4 text-[var(--color-danger)]" aria-hidden="true" />
            </div>
            <p
              data-testid="summary-discrepancy-lines"
              className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-danger-fg)]"
            >
              {comparison.summary.discrepancy_lines}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex h-full flex-col justify-between p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-secondary)]">
              <span>Da verificare</span>
              <Eye className="h-4 w-4 text-[var(--color-warning)]" aria-hidden="true" />
            </div>
            <p
              data-testid="summary-review-lines"
              className="mt-2 text-2xl font-semibold tabular-nums text-[var(--color-warning-fg)]"
            >
              {comparison.summary.review_lines}
            </p>
          </CardContent>
        </Card>

        <Card className="col-span-2 lg:col-span-1 border-[var(--color-border-strong)]">
          <CardContent className="flex h-full flex-col justify-between p-4">
            <p className="text-xs font-medium leading-4 text-[var(--color-ink-secondary)]">
              Incremento di prezzo da verificare
            </p>
            <p
              data-testid="summary-price-exposure"
              className="mt-2 text-xl font-semibold tabular-nums text-[var(--color-ink-primary)] xl:text-2xl"
            >
              {formatExactMoney(comparison.summary.price_exposure, comparison.currency)}
            </p>
            {typeof comparison.summary.comparable_lines === "number" ? (
              <p className="mt-1 text-[11px] text-[var(--color-ink-secondary)] tabular-nums">
                Su {comparison.summary.comparable_lines}{" "}
                {comparison.summary.comparable_lines === 1
                  ? "riga confrontabile"
                  : "righe confrontabili"}
              </p>
            ) : null}
          </CardContent>
        </Card>
      </section>

      {/* Additive Backend Net Totals Strip */}
      {hasBackendTotals ? (
        <div
          data-testid="comparable-totals-strip"
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-xl border border-[var(--color-border-default)] bg-[var(--color-surface)] px-4 py-3 text-xs tabular-nums"
        >
          <span className="text-[var(--color-ink-secondary)]">
            Totali netti calcolati sulle{" "}
            <strong className="text-[var(--color-ink-primary)]">
              {comparison.summary.comparable_lines ?? 0} righe confrontabili
            </strong>{" "}
            (escluse righe in revisione o prive di controparte):
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <span>
              <span className="text-[var(--color-ink-secondary)]">Netto ordinato: </span>
              <strong
                data-testid="summary-ordered-net-total"
                className="font-mono font-semibold text-[var(--color-ink-primary)]"
              >
                {formatExactMoney(comparison.summary.ordered_net_total, comparison.currency)}
              </strong>
            </span>
            <span>
              <span className="text-[var(--color-ink-secondary)]">Netto confermato: </span>
              <strong
                data-testid="summary-confirmed-net-total"
                className="font-mono font-semibold text-[var(--color-ink-primary)]"
              >
                {formatExactMoney(comparison.summary.confirmed_net_total, comparison.currency)}
              </strong>
            </span>
          </div>
        </div>
      ) : null}

      {/* Structured Document-level Anomalies (Header anomalies) */}
      {documentAnomalies.length > 0 ? (
        <Card
          data-testid="document-anomalies-card"
          className="border-[var(--color-danger-border)] bg-[var(--color-surface)]"
        >
          <CardContent className="space-y-3 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-danger-fg)]">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Anomalie di intestazione / documento ({documentAnomalies.length})</span>
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              {documentAnomalies.map((anom, idx) => (
                <div
                  key={`${anom.code}-${anom.field}-${idx}`}
                  className="rounded-lg border border-[var(--color-border-default)] bg-[var(--color-canvas)]/70 p-3 text-xs space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-[var(--color-ink-primary)]">
                        {getAnomalyLabel(anom.code)}
                      </span>
                      <Badge variant="neutral" className="font-mono text-[10px]">
                        {anom.code}
                      </Badge>
                    </div>
                    <SeverityBadge severity={anom.severity} />
                  </div>
                  <p className="text-[var(--color-ink-secondary)]">{anom.message}</p>
                  {(anom.expected !== null || anom.actual !== null) ? (
                    <p className="font-mono text-[11px] text-[var(--color-ink-primary)]">
                      {getFieldLabel(anom.field)}: {anom.expected ?? "—"} → {anom.actual ?? "—"}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Document-level Warnings */}
      {comparison.warnings.length > 0 ? (
        <div className="space-y-2">
          {comparison.warnings.map((w, idx) => {
            const text = typeof w === "string" ? w : w.message;
            return (
              <Alert key={idx} variant="warning" title="Avviso documento">
                {text}
              </Alert>
            );
          })}
        </div>
      ) : null}

      {/* Main Comparison Table */}
      <ComparisonLinesTable
        lines={comparison.lines}
        currency={comparison.currency}
        selectedLineId={selectedLineId}
        onSelectLine={(line) => setSelectedLineId(line.id)}
      />

      {/* Side Inspector Panel */}
      <LineInspectorDrawer
        line={selectedLine}
        currency={comparison.currency}
        purchaseOrderNumber={poLabel}
        confirmationNumber={coLabel}
        currentIndex={selectedIndex}
        totalCount={comparison.lines.length}
        onClose={() => setSelectedLineId(null)}
        onSelectPrevious={() => {
          if (selectedIndex > 0) {
            const prev = comparison.lines[selectedIndex - 1];
            if (prev) setSelectedLineId(prev.id);
          }
        }}
        onSelectNext={() => {
          if (selectedIndex >= 0 && selectedIndex < comparison.lines.length - 1) {
            const next = comparison.lines[selectedIndex + 1];
            if (next) setSelectedLineId(next.id);
          }
        }}
      />
    </div>
  );
}
