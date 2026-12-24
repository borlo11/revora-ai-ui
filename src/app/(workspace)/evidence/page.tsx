"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { FileSearch } from "lucide-react";
import { Panel, PanelEmpty } from "@/components/dashboard/panel";
import { DemoDataNotice } from "@/components/status/demo-data-notice";
import { SeverityBadge } from "@/components/status/status-badge";
import { getAnomalyLabel, getFieldLabel } from "@/lib/presentation/formatters";
import { useApp } from "@/lib/state/app-context";

export default function EvidencePage() {
  const { mode, activeComparisons } = useApp();
  const [query, setQuery] = useState("");

  const evidence = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeComparisons
      .flatMap((rec) =>
        rec.data.lines.flatMap((line) =>
          line.anomalies.map((a, i) => ({
            key: `${rec.data.comparison_id}-${line.id}-${i}`,
            comparisonId: rec.data.comparison_id,
            po: rec.data.purchase_order_number,
            supplier: rec.data.supplier_name,
            sku: line.sku ?? "—",
            page: line.confirmed?.source_page ?? null,
            row: line.confirmed?.source_row ?? null,
            anomaly: a,
          }))
        )
      )
      .filter((e) => !q || [e.po, e.supplier, e.sku, e.anomaly.code].some((v) => (v ?? "").toLowerCase().includes(q)));
  }, [activeComparisons, query]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-balance text-2xl font-semibold tracking-[-0.03em] text-fg">Evidence Explorer</h1>
          <p className="mt-1 text-pretty text-sm leading-relaxed text-fg-2">
            Ogni anomalia con il valore atteso, il valore confermato e la posizione nel documento sorgente.
          </p>
        </div>
        <label className="relative sm:w-72">
          <span className="sr-only">Filtra evidenze</span>
          <FileSearch className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fg-3" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtra per PO, SKU, fornitore…"
            className="h-9 w-full rounded-md border border-line bg-panel pl-8 pr-3 text-sm text-fg placeholder:text-fg-3 focus:border-accent focus:outline-none"
          />
        </label>
      </div>
      {mode === "demo" ? <DemoDataNotice detail="Evidenze estratte dal dataset dimostrativo." /> : null}

      <Panel id="evidence" title={`${evidence.length} evidenze`} description="Clic su una riga per aprire il confronto">
        {evidence.length === 0 ? (
          <PanelEmpty title="Nessuna evidenza">Non ci sono anomalie che corrispondono al filtro.</PanelEmpty>
        ) : (
          <div className="table-scroll overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-line-2 text-[11px] uppercase tracking-[0.06em] text-fg-3">
                  <th scope="col" className="px-5 py-2.5 font-medium">Documento / SKU</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Anomalia</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Atteso</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Confermato</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Fonte</th>
                  <th scope="col" className="px-5 py-2.5 font-medium">Gravità</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-2">
                {evidence.map((e) => (
                  <tr key={e.key} className="hover:bg-panel-hover">
                    <td className="px-5 py-3">
                      <Link href={`/comparisons/${e.comparisonId}`} className="font-mono text-[12.5px] font-medium text-fg hover:text-accent">
                        {e.po ?? "—"}
                      </Link>
                      <div className="font-mono text-[11px] text-fg-3">{e.sku}</div>
                    </td>
                    <td className="px-3 py-3 text-fg">
                      {getAnomalyLabel(e.anomaly.code)}
                      <div className="text-[11px] text-fg-3">{getFieldLabel(e.anomaly.field)}</div>
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-fg-2">{e.anomaly.expected ?? "—"}</td>
                    <td className="px-3 py-3 font-mono text-xs text-fg">{e.anomaly.actual ?? "—"}</td>
                    <td className="px-3 py-3 font-mono text-[11px] text-fg-3">
                      {e.page != null ? `p.${e.page}` : "—"}
                      {e.row != null ? ` · r.${e.row}` : ""}
                    </td>
                    <td className="px-5 py-3">
                      <SeverityBadge severity={e.anomaly.severity} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
