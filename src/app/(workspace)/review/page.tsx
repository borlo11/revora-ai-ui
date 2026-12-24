"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { FileDiff } from "lucide-react";
import { BackendOfflinePanel } from "@/components/compare/backend-offline-panel";
import { Panel } from "@/components/dashboard/panel";
import { RecentComparisonsTable } from "@/components/dashboard/recent-comparisons-table";
import { REVIEW_DECISION_META } from "@/components/dashboard/review-decision-tag";
import { useDashboardData } from "@/components/dashboard/use-dashboard-data";
import { DemoDataNotice } from "@/components/status/demo-data-notice";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { compareReviewPriority, isOpenForReview } from "@/lib/presentation/review-state";
import type { ReviewDecision } from "@/lib/types/api";
import { cn } from "@/lib/utils";

type ReviewFilter = "OPEN" | ReviewDecision | "ALL";

export default function ReviewPage() {
  const { mode, backendHealth, metrics, serverLoading } = useDashboardData();
  const [filter, setFilter] = useState<ReviewFilter>("OPEN");

  const breakdown = metrics.reviewBreakdown;

  const filterDefs = useMemo<Array<{ key: ReviewFilter; label: string; count: number }>>(
    () => [
      { key: "OPEN", label: "Aperte", count: breakdown.open },
      { key: "PENDING", label: REVIEW_DECISION_META.PENDING.label, count: breakdown.pending },
      { key: "NEEDS_INFO", label: REVIEW_DECISION_META.NEEDS_INFO.label, count: breakdown.needsInfo },
      { key: "DISPUTED", label: REVIEW_DECISION_META.DISPUTED.label, count: breakdown.disputed },
      { key: "CONFIRMED", label: REVIEW_DECISION_META.CONFIRMED.label, count: breakdown.confirmed },
      { key: "ALL", label: "Tutti", count: metrics.allRows.length },
    ],
    [breakdown, metrics.allRows.length]
  );

  const rows = useMemo(() => {
    const sorted = metrics.allRows.slice().sort(compareReviewPriority);
    if (filter === "ALL") return sorted;
    if (filter === "OPEN") return sorted.filter((r) => isOpenForReview(r));
    return sorted.filter((r) => (r.review_status ?? "PENDING") === filter);
  }, [metrics.allRows, filter]);

  const activeFilterMeta = filterDefs.find((f) => f.key === filter);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-balance text-2xl font-semibold tracking-[-0.03em] text-fg">
            Revisione operatore
          </h1>
          <p className="mt-1 text-pretty text-sm leading-relaxed text-fg-2">
            Gestione delle decisioni umane su ogni confronto. La conformità automatica non sostituisce
            l&apos;approvazione finale dell&apos;operatore.
          </p>
        </div>
        <Button variant="primary" size="md" asChild>
          <Link href="/compare">
            <FileDiff className="h-4 w-4" aria-hidden="true" />
            Nuovo confronto
          </Link>
        </Button>
      </div>

      {mode === "demo" ? (
        <DemoDataNotice detail="Stati di revisione simulati sul dataset dimostrativo. I contatori sono sincronizzati con la panoramica e la barra laterale." />
      ) : backendHealth.state === "offline" ? (
        <BackendOfflinePanel title="Backend locale offline — impossibile caricare la coda di revisione" />
      ) : mode === "pilot" ? (
        <Alert variant="info" title="Revisione umana obbligatoria (Pilot RC 0.3.1)">
          Apri un confronto per registrare la decisione operatore (Confermato, Contestato o Richiesti
          chiarimenti) nel database locale cifrato.
        </Alert>
      ) : null}

      {/* Compact operator workload strip */}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-panel px-4 py-3.5 shadow-hair">
          <dt className="text-xs font-medium text-fg-2">Revisioni aperte</dt>
          <dd
            data-testid="review-page-open-count"
            className="mt-1 font-mono text-2xl font-semibold tabular-nums text-warn-fg"
          >
            {breakdown.open}
          </dd>
          <dd className="mt-0.5 text-[11px] text-fg-3">Da chiudere con decisione umana</dd>
        </div>
        <div className="rounded-xl border border-line bg-panel px-4 py-3.5 shadow-hair">
          <dt className="text-xs font-medium text-fg-2">In attesa di triage</dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-fg">
            {breakdown.pending}
          </dd>
          <dd className="mt-0.5 text-[11px] text-fg-3">Nessuna azione ancora registrata</dd>
        </div>
        <div className="rounded-xl border border-line bg-panel px-4 py-3.5 shadow-hair">
          <dt className="text-xs font-medium text-fg-2">Contestati / Info</dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-bad-fg">
            {breakdown.disputed + breakdown.needsInfo}
          </dd>
          <dd className="mt-0.5 text-[11px] text-fg-3">
            {breakdown.disputed} {breakdown.disputed === 1 ? "contestato" : "contestati"} ·{" "}
            {breakdown.needsInfo} {breakdown.needsInfo === 1 ? "info richiesta" : "info richieste"}
          </dd>
        </div>
        <div className="rounded-xl border border-line bg-panel px-4 py-3.5 shadow-hair">
          <dt className="text-xs font-medium text-fg-2">Approvati dall&apos;operatore</dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ok-fg">
            {breakdown.confirmed}
          </dd>
          <dd className="mt-0.5 text-[11px] text-fg-3">Chiusi con conferma umana</dd>
        </div>
      </dl>

      <Panel
        id="filters"
        title="Filtra per decisione umana"
        description="Seleziona uno stato per isolare i confronti nella coda operativa"
        bodyClassName="flex flex-wrap gap-1.5 px-4 py-3 sm:px-5"
      >
        {filterDefs.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              aria-pressed={active}
              data-testid={`review-filter-${f.key}`}
              onClick={() => setFilter(f.key)}
              className={cn(
                "inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                active
                  ? "border-accent-line bg-accent-soft text-accent"
                  : "border-line bg-panel text-fg-2 hover:border-line-strong hover:bg-panel-2 hover:text-fg"
              )}
            >
              <span>{f.label}</span>
              <span
                className={cn(
                  "rounded px-1 font-mono text-[10.5px] tabular-nums",
                  active ? "bg-panel/80 text-accent" : "bg-panel-2 text-fg-3"
                )}
              >
                {f.count}
              </span>
            </button>
          );
        })}
      </Panel>

      <RecentComparisonsTable
        id="review-queue-table"
        title={`Coda di revisione · ${activeFilterMeta?.label ?? "Aperte"}`}
        description="Ordinata per priorità operativa (in attesa prima, poi contestati, richieste info e gravità). Clic su una riga per aprire il confronto."
        rows={rows}
        loading={serverLoading}
        hideDefaultAction
        emptyTitle="Nessun confronto in questo stato"
        emptyDescription="Cambia filtro decisionale oppure avvia un nuovo confronto ordine / conferma."
      />
    </div>
  );
}
