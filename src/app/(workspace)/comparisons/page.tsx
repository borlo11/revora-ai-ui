"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, ChevronLeft, ChevronRight, FileDiff, Search } from "lucide-react";
import { BackendOfflinePanel } from "@/components/compare/backend-offline-panel";
import { ReviewDecisionTag } from "@/components/dashboard/review-decision-tag";
import { DemoDataNotice } from "@/components/status/demo-data-notice";
import { StatusBadge } from "@/components/status/status-badge";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { procurementApi } from "@/lib/api/client";
import {
  formatDateTime,
  formatExactMoney,
} from "@/lib/presentation/formatters";
import { resolveReviewDecision } from "@/lib/presentation/review-state";
import { useApp } from "@/lib/state/app-context";
import type { ComparisonListResponse, ComparisonStatus, ReviewDecision } from "@/lib/types/api";
import { cn } from "@/lib/utils";

function ComparisonsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const {
    mode,
    isBackendMode,
    backendHealth,
    authState,
    apiBaseUrl,
    activeComparisons,
    liveCacheWarning,
    dataRevision,
  } = useApp();

  const [query, setQuery] = useState(initialQuery);
  const [lookupId, setLookupId] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ComparisonStatus>("ALL");
  const [reviewFilter, setReviewFilter] = useState<"ALL" | ReviewDecision>("ALL");
  const [supplierFilter, setSupplierFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<
    "created_at" | "status" | "discrepancy_lines" | "review_lines" | "total_lines" | "price_exposure"
  >("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [serverData, setServerData] = useState<ComparisonListResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const paramQ = searchParams.get("q");
    if (paramQ !== null) setQuery(paramQ);
  }, [searchParams]);

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter, reviewFilter, supplierFilter, sortBy, sortDir, mode]);

  useEffect(() => {
    if (!isBackendMode || backendHealth.state !== "online" || authState === "unauthenticated") {
      setServerData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    procurementApi
      .listComparisons(
        {
          page,
          pageSize,
          status: statusFilter,
          reviewStatus: reviewFilter,
          q: query,
          supplier: supplierFilter,
          sortBy,
          sortDir,
        },
        apiBaseUrl
      )
      .then((res) => {
        if (!cancelled) setServerData(res);
      })
      .catch(() => {
        if (!cancelled) setServerData(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [
    isBackendMode,
    backendHealth.state,
    authState,
    apiBaseUrl,
    page,
    statusFilter,
    reviewFilter,
    query,
    supplierFilter,
    sortBy,
    sortDir,
    dataRevision,
  ]);

  const useServer = Boolean(isBackendMode && serverData);

  const suppliers = useMemo(() => {
    if (useServer && serverData) {
      return serverData.stats.suppliers.map((s) => s.supplier_name).sort();
    }
    const names = new Set<string>();
    for (const rec of activeComparisons) {
      names.add(rec.data.supplier_name ?? "Fornitore non indicato");
    }
    return Array.from(names).sort();
  }, [useServer, serverData, activeComparisons]);

  const rows = useMemo(() => {
    if (useServer && serverData) {
      return serverData.items.map((item) => ({
        comparison_id: item.comparison_id,
        purchase_order_number: item.purchase_order_number,
        confirmation_number: item.confirmation_number,
        supplier_name: item.supplier_name,
        status: item.status,
        review_status: item.review_status,
        total_lines: item.summary.total_lines,
        matched_lines: item.summary.matched_lines,
        discrepancy_lines: item.summary.discrepancy_lines,
        review_lines: item.summary.review_lines,
        price_exposure: item.summary.price_exposure,
        currency: item.currency,
        createdAt: item.created_at,
      }));
    }
    const q = query.trim().toLowerCase();
    return activeComparisons
      .filter((rec) => {
        const c = rec.data;
        const supplierLabel = c.supplier_name ?? "Fornitore non indicato";
        const resolvedReview = resolveReviewDecision(c.comparison_id, mode, null);
        if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
        if (reviewFilter !== "ALL" && (resolvedReview ?? "PENDING") !== reviewFilter) return false;
        if (supplierFilter !== "ALL" && supplierLabel !== supplierFilter) return false;
        if (q) {
          const hit =
            (c.purchase_order_number ?? "").toLowerCase().includes(q) ||
            (c.confirmation_number ?? "").toLowerCase().includes(q) ||
            supplierLabel.toLowerCase().includes(q) ||
            c.comparison_id.toLowerCase().includes(q) ||
            c.lines.some(
              (l) =>
                (l.sku ?? "").toLowerCase().includes(q) ||
                (l.description ?? "").toLowerCase().includes(q)
            );
          if (!hit) return false;
        }
        return true;
      })
      .map((rec) => ({
        comparison_id: rec.data.comparison_id,
        purchase_order_number: rec.data.purchase_order_number,
        confirmation_number: rec.data.confirmation_number,
        supplier_name: rec.data.supplier_name,
        status: rec.data.status,
        review_status: resolveReviewDecision(rec.data.comparison_id, mode, null),
        total_lines: rec.data.summary.total_lines,
        matched_lines: rec.data.summary.matched_lines,
        discrepancy_lines: rec.data.summary.discrepancy_lines,
        review_lines: rec.data.summary.review_lines,
        price_exposure: rec.data.summary.price_exposure,
        currency: rec.data.currency,
        createdAt: rec.createdAt,
      }));
  }, [useServer, serverData, activeComparisons, query, statusFilter, reviewFilter, supplierFilter, mode]);

  const handleOpenById = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupId.trim();
    if (!cleaned) return;
    router.push(`/comparisons/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)]">
            Storico confronti
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
            Archivio dei confronti eseguiti tra ordini di acquisto e conferme fornitori.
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
        <DemoDataNotice detail="Elenco confronti popolato con i 3 scenari principali (standard, clean, complex) e 3 record storici dimostrativi." />
      ) : (
        <div className="space-y-3">
          {backendHealth.state === "offline" ? (
            <BackendOfflinePanel title="Backend offline — impossibile caricare lo storico reale" />
          ) : null}
          {liveCacheWarning ? (
            <Alert variant="warning" title="Avviso cache locale">
              {liveCacheWarning}
            </Alert>
          ) : null}
          <Card>
            <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
              <p className="text-xs leading-5 text-[var(--color-ink-secondary)]">
                {useServer && serverData
                  ? `Storico reale letto direttamente da SQLite cifrato (${serverData.total} risultati filtrati su ${serverData.stats.total_comparisons} totali).`
                  : "Inserisci un ID confronto per aprirlo direttamente dal database locale."}
              </p>
              <form onSubmit={handleOpenById} className="flex shrink-0 items-center gap-2">
                <label htmlFor="lookup-comparison-id" className="sr-only">
                  Apri confronto per ID persistito
                </label>
                <Input
                  id="lookup-comparison-id"
                  data-testid="lookup-comparison-id-input"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  placeholder="cmp_..."
                  className="h-8 w-56 font-mono text-xs"
                />
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  data-testid="lookup-comparison-id-btn"
                  disabled={!lookupId.trim()}
                >
                  Apri ID
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[var(--color-border-default)] bg-[var(--color-canvas)]/70 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[220px] sm:flex-initial sm:w-72">
                <label htmlFor="history-search" className="sr-only">
                  Cerca nello storico confronti
                </label>
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="history-search"
                  data-testid="history-search-input"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cerca PO, conferma, fornitore o ID..."
                  className="h-9 w-full rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] pl-8 pr-3 text-xs text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-brand)] focus:outline-none"
                />
              </div>

              {suppliers.length > 0 ? (
                <select
                  aria-label="Filtra per fornitore"
                  value={supplierFilter}
                  onChange={(e) => setSupplierFilter(e.target.value)}
                  className="h-9 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] px-2.5 text-xs text-[var(--color-ink-primary)] focus:border-[var(--color-brand)] focus:outline-none cursor-pointer"
                >
                  <option value="ALL">Tutti i fornitori</option>
                  {suppliers.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              ) : null}

              <select
                aria-label="Filtra per revisione umana"
                data-testid="history-review-filter"
                value={reviewFilter}
                onChange={(e) => setReviewFilter(e.target.value as "ALL" | ReviewDecision)}
                className="h-9 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] px-2.5 text-xs text-[var(--color-ink-primary)] focus:border-[var(--color-brand)] focus:outline-none cursor-pointer"
              >
                <option value="ALL">Tutte le revisioni</option>
                <option value="PENDING">In attesa</option>
                <option value="CONFIRMED">Approvato</option>
                <option value="DISPUTED">Contestato</option>
                <option value="NEEDS_INFO">Info richieste</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isBackendMode ? (
                <>
                  <select
                    aria-label="Ordina per"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="h-8 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] px-2 text-xs text-[var(--color-ink-primary)] cursor-pointer"
                  >
                    <option value="created_at">Data</option>
                    <option value="price_exposure">Esposizione</option>
                    <option value="discrepancy_lines">Anomalie</option>
                    <option value="review_lines">Da verificare</option>
                    <option value="total_lines">Righe totali</option>
                    <option value="status">Stato</option>
                  </select>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSortDir((d) => (d === "desc" ? "asc" : "desc"))}
                  >
                    {sortDir === "desc" ? "Decrescente" : "Crescente"}
                  </Button>
                </>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtro stato documenti">
            {[
              { key: "ALL" as const, label: "Tutti" },
              { key: "DISCREPANCY" as const, label: "Con anomalie" },
              { key: "REVIEW_REQUIRED" as const, label: "Da verificare" },
              { key: "MATCH" as const, label: "Conformi" },
            ].map((chip) => {
              const active = statusFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setStatusFilter(chip.key)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "border-[var(--color-brand)] bg-[var(--color-brand-soft)] text-[var(--color-brand)]"
                      : "border-[var(--color-border-default)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]"
                  )}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto table-scroll">
          <table className="w-full min-w-[900px] text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--color-border-default)] bg-[var(--color-canvas)]/60 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)]">
                <th className="px-4 py-3">Ordine</th>
                <th className="px-4 py-3">Conferma</th>
                <th className="px-4 py-3">Fornitore</th>
                <th className="px-4 py-3">Esito auto</th>
                <th className="px-4 py-3">Revisione</th>
                <th className="px-4 py-3 text-right">Righe (Conf. / Anom. / Ver.)</th>
                <th className="px-4 py-3 text-right">Incremento prezzo</th>
                <th className="px-4 py-3">Data</th>
                <th className="px-4 py-3 text-right">Dettaglio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-subtle)] bg-[var(--color-surface)]">
              {loading && rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-xs text-[var(--color-ink-secondary)]">
                    Caricamento storico dal backend locale...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-xs text-[var(--color-ink-secondary)]">
                    Nessun confronto corrisponde ai criteri selezionati.
                  </td>
                </tr>
              ) : (
                rows.map((c) => (
                  <tr
                    key={c.comparison_id}
                    onClick={() => router.push(`/comparisons/${c.comparison_id}`)}
                    className="group cursor-pointer transition-colors hover:bg-[var(--color-surface-hover)]"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-[var(--color-ink-primary)] whitespace-nowrap">
                      <Link
                        href={`/comparisons/${c.comparison_id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex min-h-6 items-center hover:text-[var(--color-brand)]"
                      >
                        {c.purchase_order_number ?? "PO ND"}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-mono text-[var(--color-ink-secondary)] whitespace-nowrap">
                      {c.confirmation_number ?? "CO ND"}
                    </td>
                    <td className="px-4 py-3 font-medium text-[var(--color-ink-primary)]">
                      {c.supplier_name ?? "Non indicato"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={c.status} scope="document" />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {c.review_status ? (
                        <ReviewDecisionTag decision={c.review_status} />
                      ) : (
                        <span className="text-[var(--color-ink-muted)]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-[var(--color-ink-primary)]">
                        {c.total_lines}
                      </span>
                      <span className="ml-1.5 text-[var(--color-ink-secondary)]">
                        ({c.matched_lines} /{" "}
                        <span className="text-[var(--color-danger-fg)]">
                          {c.discrepancy_lines}
                        </span>{" "}
                        /{" "}
                        <span className="text-[var(--color-warning-fg)]">
                          {c.review_lines}
                        </span>
                        )
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium tabular-nums whitespace-nowrap text-[var(--color-ink-primary)]">
                      {formatExactMoney(c.price_exposure, c.currency)}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[var(--color-ink-secondary)] whitespace-nowrap">
                      {formatDateTime(c.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        href={`/comparisons/${c.comparison_id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex min-h-6 items-center gap-1 rounded px-1.5 font-medium text-[var(--color-brand)] hover:bg-[var(--color-brand-soft)]"
                      >
                        Ispeziona
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {useServer && serverData && serverData.total_pages > 1 ? (
          <div className="flex items-center justify-between border-t border-[var(--color-border-subtle)] bg-[var(--color-canvas)]/50 px-4 py-3 text-xs tabular-nums">
            <span className="text-[var(--color-ink-secondary)]">
              Pagina <strong>{serverData.page}</strong> di {serverData.total_pages} ({serverData.total} confronti)
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={serverData.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Prec.
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={serverData.page >= serverData.total_pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Succ.
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  );
}

export default function ComparisonsPage() {
  return (
    <Suspense
      fallback={
        <Card>
          <CardContent className="p-8 text-center text-xs text-[var(--color-ink-secondary)]">
            Caricamento storico confronti...
          </CardContent>
        </Card>
      }
    >
      <ComparisonsContent />
    </Suspense>
  );
}
