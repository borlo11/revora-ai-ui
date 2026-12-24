import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { DashboardRow } from "@/components/dashboard/use-dashboard-data";
import { Panel, PanelEmpty } from "@/components/dashboard/panel";
import { ReviewDecisionTag } from "@/components/dashboard/review-decision-tag";
import { formatExactMoney } from "@/lib/presentation/formatters";
import { cn } from "@/lib/utils";

export function ReviewQueue({
  items,
  totalOpenCount,
}: {
  items: DashboardRow[];
  totalOpenCount?: number;
}) {
  const openCount = totalOpenCount ?? items.length;

  return (
    <Panel
      id="queue"
      title="Coda di revisione"
      description="Priorità per stato operatore, gravità ed esposizione"
      action={
        <Link
          href="/review"
          className="inline-flex min-h-6 items-center gap-1.5 rounded px-1.5 text-xs font-medium text-fg-2 transition-colors hover:bg-panel-2 hover:text-fg"
        >
          <span>Apri coda</span>
          {openCount > 0 ? (
            <span
              data-testid="queue-open-count"
              className="rounded border border-warn-line bg-warn-bg px-1.5 font-mono text-[10px] font-semibold leading-4 text-warn-fg tabular-nums"
            >
              {openCount}
            </span>
          ) : null}
        </Link>
      }
    >
      {items.length === 0 ? (
        <PanelEmpty title="Coda vuota">Tutti i confronti aperti sono stati revisionati.</PanelEmpty>
      ) : (
        <ul className="divide-y divide-line-2">
          {items.map((item) => {
            const flagged = item.discrepancy_lines + item.review_lines;
            const hasExposure =
              item.price_exposure &&
              item.price_exposure !== "0" &&
              item.price_exposure !== "0.00";
            return (
              <li key={item.comparison_id}>
                <Link
                  href={`/comparisons/${item.comparison_id}`}
                  className="group flex items-center gap-2.5 px-4 py-3 transition-colors hover:bg-panel-hover sm:px-5"
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold tabular-nums",
                      item.status === "DISCREPANCY" || item.status === "ERROR"
                        ? "border-bad-line bg-bad-bg text-bad-fg"
                        : item.status === "REVIEW_REQUIRED"
                          ? "border-warn-line bg-warn-bg text-warn-fg"
                          : "border-line bg-panel-2 text-fg-2"
                    )}
                    aria-label={`${flagged} righe da attenzionare`}
                  >
                    {flagged}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-[12.5px] font-semibold text-fg transition-colors group-hover:text-accent">
                      {item.purchase_order_number ?? "—"}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-fg-3">
                      <span className="truncate">{item.supplier_name ?? "Fornitore non indicato"}</span>
                      {hasExposure ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="shrink-0 font-mono font-medium tabular-nums text-bad-fg">
                            {formatExactMoney(item.price_exposure, item.currency)}
                          </span>
                        </>
                      ) : item.price_exposure === null ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="shrink-0 font-mono text-warn-fg">Non calc.</span>
                        </>
                      ) : null}
                    </span>
                  </span>
                  {item.review_status ? (
                    <ReviewDecisionTag decision={item.review_status} className="shrink-0" />
                  ) : null}
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-fg-3 transition-transform group-hover:translate-x-0.5 group-hover:text-fg"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
