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

export function RecentComparisonsTable({ rows, loading }: { rows: DashboardRow[]; loading?: boolean }) {
  const router = useRouter();

  return (
    <Panel
      id="recent"
      title="Confronti recenti"
      description="Ultime coppie ordine / conferma elaborate"
      action={
        <Link
          href="/comparisons"
          className="inline-flex items-center gap-1 text-xs font-medium text-fg-2 hover:text-fg"
        >
          Vedi tutti
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      }
    >
      {loading && rows.length === 0 ? (
        <div className="flex flex-col gap-2 p-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-9 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <PanelEmpty title="Nessun confronto ancora">
          Carica un ordine e la relativa conferma per avviare la prima riconciliazione.
        </PanelEmpty>
      ) : (
        <div className="table-scroll overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-line-2 text-[11px] font-medium uppercase tracking-[0.06em] text-fg-3">
                <th scope="col" className="px-5 py-2.5 font-medium">Documento</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Fornitore</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Esito</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Revisione</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Righe</th>
                <th scope="col" className="px-5 py-2.5 text-right font-medium">Esposizione</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-2">
              {rows.map((row) => {
                const flagged = row.discrepancy_lines + row.review_lines;
                const href = `/comparisons/${row.comparison_id}`;
                return (
                  <tr
                    key={row.comparison_id}
                    onClick={() => router.push(href)}
                    className="group cursor-pointer transition-colors hover:bg-panel-hover"
                  >
                    <td className="whitespace-nowrap px-5 py-3">
                      <Link
                        href={href}
                        onClick={(e) => e.stopPropagation()}
                        className="font-mono text-[12.5px] font-medium text-fg group-hover:text-accent"
                      >
                        {row.purchase_order_number ?? "—"} / {row.confirmation_number ?? "—"}
                      </Link>
                      <div className="mt-0.5 text-[11px] text-fg-3">{formatDateTime(row.createdAt)}</div>
                    </td>
                    <td className="max-w-[200px] truncate px-3 py-3 text-fg-2">{row.supplier_name ?? "—"}</td>
                    <td className="px-3 py-3">
                      <StatusBadge status={row.status} scope="document" />
                    </td>
                    <td className="px-3 py-3">
                      {row.review_status ? <ReviewDecisionTag decision={row.review_status} /> : <span className="text-fg-3">—</span>}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      <span className={cn(flagged > 0 ? "text-fg" : "text-fg-3")}>{flagged}</span>
                      <span className="text-fg-3">/{row.total_lines}</span>
                    </td>
                    <td
                      className={cn(
                        "px-5 py-3 text-right font-mono tabular-nums",
                        row.price_exposure && row.price_exposure !== "0" && row.price_exposure !== "0.00"
                          ? "text-fg"
                          : "text-fg-3"
                      )}
                    >
                      {row.price_exposure ? formatExactMoney(row.price_exposure, row.currency) : "—"}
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
