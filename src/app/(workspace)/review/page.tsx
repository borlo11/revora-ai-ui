"use client";

import React, { useMemo, useState } from "react";
import { Panel } from "@/components/dashboard/panel";
import { RecentComparisonsTable } from "@/components/dashboard/recent-comparisons-table";
import { REVIEW_DECISION_META } from "@/components/dashboard/review-decision-tag";
import { useDashboardData } from "@/components/dashboard/use-dashboard-data";
import { DemoDataNotice } from "@/components/status/demo-data-notice";
import type { ReviewDecision } from "@/lib/types/api";
import { cn } from "@/lib/utils";

const FILTERS: (ReviewDecision | "ALL")[] = ["ALL", "PENDING", "NEEDS_INFO", "DISPUTED", "CONFIRMED"];

export default function ReviewPage() {
  const { mode, metrics, serverLoading } = useDashboardData();
  const [filter, setFilter] = useState<ReviewDecision | "ALL">("ALL");

  const rows = useMemo(() => {
    const flagged = metrics.rows.filter((r) => r.status !== "MATCH");
    return filter === "ALL" ? flagged : flagged.filter((r) => (r.review_status ?? "PENDING") === filter);
  }, [metrics.rows, filter]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-balance text-2xl font-semibold tracking-[-0.03em] text-fg">Revisione operatore</h1>
        <p className="mt-1 text-pretty text-sm leading-relaxed text-fg-2">
          Confronti con differenze in attesa di una decisione umana. Nessuna modifica viene inviata in automatico.
        </p>
      </div>
      {mode === "demo" ? <DemoDataNotice detail="Stati di revisione simulati sul dataset dimostrativo." /> : null}

      <Panel id="filters" title="Filtra per decisione" bodyClassName="flex flex-wrap gap-1.5 px-4 py-3 sm:px-5">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
              filter === f ? "border-accent-line bg-accent-soft text-accent" : "border-line text-fg-2 hover:bg-panel-2 hover:text-fg"
            )}
          >
            {f === "ALL" ? "Tutti" : REVIEW_DECISION_META[f].label}
          </button>
        ))}
      </Panel>

      <RecentComparisonsTable rows={rows} loading={serverLoading} />
    </div>
  );
}
