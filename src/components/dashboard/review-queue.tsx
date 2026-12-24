import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { DashboardRow } from "@/components/dashboard/use-dashboard-data";
import { Panel, PanelEmpty } from "@/components/dashboard/panel";
import { ReviewDecisionTag } from "@/components/dashboard/review-decision-tag";
import { cn } from "@/lib/utils";

export function ReviewQueue({ items }: { items: DashboardRow[] }) {
  return (
    <Panel
      id="queue"
      title="Coda di revisione"
      description="Ordinata per numero di righe da attenzionare"
      action={
        <Link href="/review" className="text-xs font-medium text-fg-2 hover:text-fg">
          Apri coda
        </Link>
      }
    >
      {items.length === 0 ? (
        <PanelEmpty title="Coda vuota">Tutti i confronti con differenze sono stati gestiti.</PanelEmpty>
      ) : (
        <ul className="divide-y divide-line-2">
          {items.map((item) => {
            const flagged = item.discrepancy_lines + item.review_lines;
            return (
              <li key={item.comparison_id}>
                <Link
                  href={`/comparisons/${item.comparison_id}`}
                  className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-panel-hover sm:px-5"
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-mono text-xs font-medium tabular-nums",
                      item.status === "DISCREPANCY" ? "bg-bad-bg text-bad-fg" : "bg-warn-bg text-warn-fg"
                    )}
                    aria-label={`${flagged} righe da attenzionare`}
                  >
                    {flagged}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-[12.5px] font-medium text-fg">
                      {item.purchase_order_number ?? "—"}
                    </span>
                    <span className="block truncate text-[11px] text-fg-3">{item.supplier_name ?? "—"}</span>
                  </span>
                  {item.review_status ? <ReviewDecisionTag decision={item.review_status} /> : null}
                  <ChevronRight className="h-4 w-4 shrink-0 text-fg-3 group-hover:text-fg" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
