"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import type { DashboardRow } from "@/components/dashboard/use-dashboard-data";
import { Panel, PanelEmpty } from "@/components/dashboard/panel";
import { ReviewDecisionTag } from "@/components/dashboard/review-decision-tag";
import { StatusBadge } from "@/components/status/status-badge";
import { formatDateTime, formatExactMoney } from "@/lib/presentation/formatters";
import { cn } from "@/lib/utils";

interface RecentComparisonsTableProps {
  rows: DashboardRow[];
  loading?: boolean;
  id?: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  hideDefaultAction?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function RecentComparisonsTable({
  rows,
  loading,
  id = "recent",
  title = "Confronti recenti",
  description = "Ultime coppie ordine / conferma elaborate",
  action,
  hideDefaultAction = false,
  emptyTitle = "Nessun confronto ancora",
  emptyDescription = "Carica un ordine e la relativa conferma per avviare la prima riconciliazione.",
}: RecentComparisonsTableProps) {
  const router = useRouter();

  const headerAction =
    action !== undefined ? (
      action
    ) : hideDefaultAction ? null : (
      <Link
        href="/comparisons"
        className="inline-flex min-h-6 items-center gap-1 rounded px-1.5 text-xs font-medium text-fg-2 transition-colors hover:bg-panel-2 hover:text-fg"
      >
        Vedi tutti
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    );

  return (
    <Panel id={id} title={title} description={description} action={headerAction}>
      {loading && rows.length === 0 ? (
        <div className="flex flex-col gap-2 p-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-9 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <PanelEmpty title={emptyTitle}>{emptyDescription}</PanelEmpty>
      ) : (
        <div className="table-scroll overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-[12px] sm:text-[12.5px]">
            <thead>
              <tr className="border-b border-line-2 bg-panel-2/40 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-fg-3">
                <th scope="col" className="py-2.5 pl-4 pr-1.5 font-semibold sm:pl-5">
                  Documento
                </th>
                <th scope="col" className="px-1.5 py-2.5 font-semibold sm:px-2">
                  Fornitore
                </th>
                <th scope="col" className="px-1.5 py-2.5 font-semibold sm:px-2">
                  Esito auto
                </th>
                <th scope="col" className="px-1.5 py-2.5 font-semibold sm:px-2">
                  Revisione
                </th>
                <th scope="col" className="px-1.5 py-2.5 text-right font-semibold sm:px-2">
                  Righe
                </th>
                <th scope="col" className="py-2.5 pl-1.5 pr-4 text-right font-semibold sm:pr-5">
                  Esposizione
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-2">
              {rows.map((row) => {
                const flagged = row.discrepancy_lines + row.review_lines;
                const href = `/comparisons/${row.comparison_id}`;
                const hasExposure =
                  row.price_exposure &&
                  row.price_exposure !== "0" &&
                  row.price_exposure !== "0.00";
                return (
                  <tr
                    key={row.comparison_id}
                    onClick={() => router.push(href)}
                    className="group cursor-pointer transition-colors hover:bg-panel-hover"
                  >
                    <td className="whitespace-nowrap py-2.5 pl-4 pr-1.5 sm:pl-5">
                      <Link
                        href={href}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex min-h-6 items-center font-mono text-[12px] font-semibold text-fg transition-colors group-hover:text-accent"
                      >
                        {row.purchase_order_number ?? "—"}
                      </Link>
                      <div className="flex items-center gap-1 text-[10.5px] tabular-nums text-fg-3">
                        <span className="font-mono">{row.confirmation_number ?? "—"}</span>
                        <span className="hidden sm:inline" aria-hidden="true">·</span>
                        <span className="hidden sm:inline">{formatDateTime(row.createdAt)}</span>
                      </div>
                    </td>
                    <td
                      className="max-w-[108px] truncate px-1.5 py-2.5 text-fg-2 sm:max-w-[124px] sm:px-2 xl:max-w-[155px]"
                      title={row.supplier_name ?? undefined}
                    >
                      {row.supplier_name ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-1.5 py-2.5 sm:px-2">
                      <StatusBadge status={row.status} scope="document" />
                    </td>
                    <td className="whitespace-nowrap px-1.5 py-2.5 sm:px-2">
                      {row.review_status ? (
                        <ReviewDecisionTag decision={row.review_status} />
                      ) : (
                        <span className="text-fg-3">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-1.5 py-2.5 text-right font-mono tabular-nums sm:px-2">
                      <span className={cn("font-medium", flagged > 0 ? "text-fg" : "text-fg-3")}>
                        {flagged}
                      </span>
                      <span className="text-fg-3">/{row.total_lines}</span>
                    </td>
                    <td
                      className={cn(
                        "whitespace-nowrap py-2.5 pl-1.5 pr-4 text-right font-mono tabular-nums sm:pr-5",
                        hasExposure ? "font-medium text-fg" : "text-fg-3"
                      )}
                    >
                      {row.price_exposure ? formatExactMoney(row.price_exposure, row.currency) : "Non calc."}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
