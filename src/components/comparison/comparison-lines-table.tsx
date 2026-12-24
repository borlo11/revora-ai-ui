"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  type ColumnDef,
  type ExpandedState,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { SeverityBadge, StatusBadge } from "@/components/status/status-badge";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  formatDaysDelta,
  formatExactDecimal,
  formatExactMoney,
  formatIsoDate,
  getAnomalyLabel,
  getFieldLabel,
} from "@/lib/presentation/formatters";
import type { ComparisonLine, ComparisonStatus } from "@/lib/types/api";
import { cn } from "@/lib/utils";

interface ComparisonLinesTableProps {
  lines: ComparisonLine[];
  currency: string | null;
  selectedLineId: string | null;
  onSelectLine: (line: ComparisonLine) => void;
}

const STATUS_PRIORITY: Record<ComparisonStatus, number> = {
  ERROR: 0,
  DISCREPANCY: 1,
  REVIEW_REQUIRED: 2,
  MATCH: 3,
};

function getLineDifferenceSummary(line: ComparisonLine, currency: string | null): string {
  if (line.anomalies.length === 0) return "—";
  const unitLabel = currency ? (currency.toUpperCase() === "EUR" ? "€" : currency) : "";
  const primary = line.anomalies[0]!;
  if (primary.code === "MISSING_LINE") return "Riga assente";
  if (primary.code === "EXTRA_LINE") {
    return primary.delta ? `${primary.delta}${unitLabel ? ` ${unitLabel}` : ""}` : "Voce extra";
  }
  if (primary.code === "PRICE_MISMATCH" && primary.delta) {
    const sign = primary.delta.startsWith("-") || primary.delta.startsWith("+") ? "" : "+";
    return `${sign}${formatExactDecimal(primary.delta)}${unitLabel ? ` ${unitLabel}` : ""}`;
  }
  if (primary.code === "QUANTITY_MISMATCH" && primary.delta) {
    return `${formatExactDecimal(primary.delta)} ${line.ordered?.unit ?? ""}`.trim();
  }
  if ((primary.code === "DELIVERY_DELAY" || primary.code === "DELIVERY_EARLY") && primary.delta) {
    return formatDaysDelta(primary.delta);
  }
  if (primary.code === "DISCOUNT_MISMATCH" && primary.delta) {
    const sign = primary.delta.startsWith("-") || primary.delta.startsWith("+") ? "" : "+";
    return `${sign}${formatExactDecimal(primary.delta)} pp`;
  }
  if (primary.delta) return primary.delta;
  if (primary.expected && primary.actual) return `${primary.expected} → ${primary.actual}`;
  return "Da verificare";
}

export function ComparisonLinesTable({
  lines,
  currency,
  selectedLineId,
  onSelectLine,
}: ComparisonLinesTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ComparisonStatus>("ALL");
  const [anomalyCodeFilter, setAnomalyCodeFilter] = useState<string>("ALL");
  const [onlyAnomalies, setOnlyAnomalies] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);

  const availableAnomalyCodes = useMemo(() => {
    const set = new Set<string>();
    for (const line of lines) {
      for (const a of line.anomalies) {
        set.add(a.code);
      }
    }
    return Array.from(set);
  }, [lines]);

  const counts = useMemo(() => {
    let discrepancy = 0;
    let review = 0;
    let matched = 0;
    for (const line of lines) {
      if (line.status === "DISCREPANCY" || line.status === "ERROR") discrepancy += 1;
      else if (line.status === "REVIEW_REQUIRED") review += 1;
      else matched += 1;
    }
    return { all: lines.length, discrepancy, review, matched };
  }, [lines]);

  const filteredData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lines.filter((line) => {
      if (onlyAnomalies && line.status === "MATCH") return false;
      if (statusFilter !== "ALL" && line.status !== statusFilter) return false;
      if (
        anomalyCodeFilter !== "ALL" &&
        !line.anomalies.some((a) => a.code === anomalyCodeFilter)
      ) {
        return false;
      }
      if (q) {
        const matchSku = (line.sku ?? "").toLowerCase().includes(q);
        const matchDesc = (line.description ?? "").toLowerCase().includes(q);
        const matchId = line.id.toLowerCase().includes(q);
        const matchAnom = line.anomalies.some(
          (a) =>
            a.message.toLowerCase().includes(q) ||
            a.code.toLowerCase().includes(q) ||
            getAnomalyLabel(a.code).toLowerCase().includes(q)
        );
        if (!matchSku && !matchDesc && !matchId && !matchAnom) return false;
      }
      return true;
    });
  }, [lines, searchQuery, statusFilter, anomalyCodeFilter, onlyAnomalies]);

  const columns = useMemo<ColumnDef<ComparisonLine>[]>(
    () => [
      {
        id: "expand",
        header: () => <span className="sr-only">Espandi</span>,
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            aria-label={row.getIsExpanded() ? "Comprimi dettagli riga" : "Espandi dettagli riga"}
            aria-expanded={row.getIsExpanded()}
            onClick={(e) => {
              e.stopPropagation();
              row.toggleExpanded();
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink-primary)] cursor-pointer"
          >
            {row.getIsExpanded() ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        ),
      },
      {
        accessorKey: "status",
        header: "Stato",
        sortingFn: (a, b) =>
          STATUS_PRIORITY[a.original.status] - STATUS_PRIORITY[b.original.status],
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "sku",
        header: "Codice",
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
            {row.original.sku ?? "—"}
          </span>
        ),
      },
      {
        accessorKey: "description",
        header: "Descrizione",
        cell: ({ row }) => {
          const desc = row.original.description ?? "Descrizione non indicata";
          return (
            <div className="max-w-[148px] xl:max-w-[196px]">
              <div className="truncate font-medium text-[var(--color-ink-primary)]" title={desc}>
                {desc}
              </div>
              <div className="font-mono text-[10px] text-[var(--color-ink-muted)]">
                Riga {row.original.id}
              </div>
            </div>
          );
        },
      },
      {
        id: "ordered_qty",
        header: "Q.tà ord.",
        accessorFn: (row) => row.ordered?.quantity ?? "",
        cell: ({ row }) => {
          const ord = row.original.ordered;
          return (
            <span className="tabular-nums text-[var(--color-ink-secondary)]">
              {ord ? `${formatExactDecimal(ord.quantity)} ${ord.unit ?? ""}`.trim() : "—"}
            </span>
          );
        },
      },
      {
        id: "confirmed_qty",
        header: "Q.tà conf.",
        accessorFn: (row) => row.confirmed?.quantity ?? "",
        cell: ({ row }) => {
          const ord = row.original.ordered;
          const conf = row.original.confirmed;
          const changed =
            !conf ||
            !ord ||
            ord.quantity !== conf.quantity ||
            ord.unit !== conf.unit;
          return (
            <span
              className={cn(
                "tabular-nums",
                changed && row.original.status !== "MATCH"
                  ? "rounded bg-[var(--color-danger-bg)] px-1.5 py-0.5 font-semibold text-[var(--color-danger-fg)]"
                  : "text-[var(--color-ink-primary)]"
              )}
            >
              {conf
                ? `${formatExactDecimal(conf.quantity)} ${conf.unit ?? ""}`.trim()
                : "Assente"}
            </span>
          );
        },
      },
      {
        id: "ordered_price",
        header: "Prezzo ord.",
        accessorFn: (row) => row.ordered?.unit_price ?? "",
        cell: ({ row }) => (
          <span className="tabular-nums text-[var(--color-ink-secondary)]">
            {row.original.ordered
              ? formatExactMoney(row.original.ordered.unit_price, currency)
              : "—"}
          </span>
        ),
      },
      {
        id: "confirmed_price",
        header: "Prezzo conf.",
        accessorFn: (row) => row.confirmed?.unit_price ?? "",
        cell: ({ row }) => {
          const ord = row.original.ordered;
          const conf = row.original.confirmed;
          const priceOrDiscountChanged =
            (ord !== null && conf !== null && ord.unit_price !== conf.unit_price) ||
            (ord !== null &&
              conf !== null &&
              (ord.discount_percent ?? ord.discount ?? null) !==
                (conf.discount_percent ?? conf.discount ?? null));
          const displayPrice = conf?.unit_price ?? conf?.net_unit_price ?? null;
          return (
            <span
              className={cn(
                "tabular-nums",
                priceOrDiscountChanged && row.original.status !== "MATCH"
                  ? "rounded bg-[var(--color-danger-bg)] px-1.5 py-0.5 font-semibold text-[var(--color-danger-fg)]"
                  : "text-[var(--color-ink-primary)]"
              )}
            >
              {conf && displayPrice !== null ? formatExactMoney(displayPrice, currency) : "—"}
            </span>
          );
        },
      },
      {
        id: "ordered_date",
        header: "Data rich.",
        accessorFn: (row) => row.ordered?.delivery_date ?? "",
        cell: ({ row }) => (
          <span className="tabular-nums text-[var(--color-ink-secondary)]">
            {formatIsoDate(row.original.ordered?.delivery_date)}
          </span>
        ),
      },
      {
        id: "confirmed_date",
        header: "Data conf.",
        accessorFn: (row) => row.confirmed?.delivery_date ?? "",
        cell: ({ row }) => {
          const ord = row.original.ordered;
          const conf = row.original.confirmed;
          const changed =
            ord !== null &&
            conf !== null &&
            ord.delivery_date !== conf.delivery_date;
          return (
            <span
              className={cn(
                "tabular-nums",
                changed && row.original.status !== "MATCH"
                  ? "rounded bg-[var(--color-warning-bg)] px-1.5 py-0.5 font-semibold text-[var(--color-warning-fg)]"
                  : "text-[var(--color-ink-primary)]"
              )}
            >
              {conf
                ? conf.delivery_date
                  ? formatIsoDate(conf.delivery_date)
                  : "Da conf."
                : "—"}
            </span>
          );
        },
      },
      {
        id: "difference",
        header: "Differenza",
        enableSorting: false,
        cell: ({ row }) => {
          const diff = getLineDifferenceSummary(row.original, currency);
          const hasAnom = row.original.anomalies.length > 0;
          return (
            <span
              className={cn(
                "font-mono text-xs tabular-nums whitespace-nowrap",
                hasAnom
                  ? "font-semibold text-[var(--color-danger-fg)]"
                  : "text-[var(--color-ink-muted)]"
              )}
            >
              {diff}
            </span>
          );
        },
      },
      {
        id: "anomaly_detail",
        header: "Anomalia",
        enableSorting: false,
        cell: ({ row }) => {
          const anomalies = row.original.anomalies;
          if (anomalies.length === 0) {
            return <span className="text-xs text-[var(--color-success-fg)]">Nessuna</span>;
          }
          const primary = anomalies[0]!;
          return (
            <div className="flex flex-wrap items-center gap-1 min-w-[128px] max-w-[175px]">
              <span className="font-medium leading-tight text-[var(--color-ink-primary)]">
                {getAnomalyLabel(primary.code)}
              </span>
              {anomalies.length > 1 ? (
                <Badge variant="neutral" className="shrink-0 px-1.5 py-0 text-[10px]">
                  +{anomalies.length - 1}
                </Badge>
              ) : null}
            </div>
          );
        },
      },
    ],
    [currency]
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting, expanded },
    onSortingChange: setSorting,
    onExpandedChange: setExpanded,
    getRowId: (row) => row.id,
    getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
  });

  const rows = table.getRowModel().rows;

  const handleRowKeyDown = (
    e: React.KeyboardEvent<HTMLTableRowElement>,
    idx: number,
    line: ComparisonLine,
    toggleExpand: () => void
  ) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = rowRefs.current[idx + 1];
      next?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = rowRefs.current[idx - 1];
      prev?.focus();
    } else if (e.key === "Enter") {
      e.preventDefault();
      onSelectLine(line);
    } else if (e.key === " ") {
      e.preventDefault();
      toggleExpand();
    }
  };

  return (
    <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-surface)] overflow-hidden">
      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 border-b border-[var(--color-border-default)] bg-[var(--color-canvas)]/70 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search + Anomaly Type Filter */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[220px] sm:flex-initial sm:w-72">
              <label htmlFor="lines-search" className="sr-only">
                Cerca tra le righe del confronto
              </label>
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-ink-muted)]"
                aria-hidden="true"
              />
              <input
                id="lines-search"
                data-testid="comparison-lines-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cerca SKU, descrizione o anomalia..."
                className="h-9 w-full rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] pl-8 pr-3 text-xs text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-brand)] focus:outline-none"
              />
            </div>

            {availableAnomalyCodes.length > 0 ? (
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal
                  className="h-3.5 w-3.5 text-[var(--color-ink-secondary)]"
                  aria-hidden="true"
                />
                <label htmlFor="anomaly-type-filter" className="sr-only">
                  Filtra per tipologia anomalia
                </label>
                <select
                  id="anomaly-type-filter"
                  data-testid="anomaly-type-filter"
                  value={anomalyCodeFilter}
                  onChange={(e) => setAnomalyCodeFilter(e.target.value)}
                  className="h-9 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] px-2.5 text-xs text-[var(--color-ink-primary)] focus:border-[var(--color-brand)] focus:outline-none cursor-pointer"
                >
                  <option value="ALL">Tutte le anomalie</option>
                  {availableAnomalyCodes.map((code) => (
                    <option key={code} value={code}>
                      {getAnomalyLabel(code)}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>

          {/* Toggle "Mostra solo anomalie" */}
          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[var(--color-ink-primary)] cursor-pointer select-none">
            <Switch
              checked={onlyAnomalies}
              onCheckedChange={setOnlyAnomalies}
              data-testid="only-anomalies-switch"
              aria-label="Mostra solo anomalie"
            />
            <span>Mostra solo anomalie</span>
          </label>
        </div>

        {/* Status Filter Chips + Keyboard Hint */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtra per stato riga">
            {[
              { key: "ALL" as const, label: `Tutte (${counts.all})` },
              { key: "DISCREPANCY" as const, label: `Anomalie (${counts.discrepancy})` },
              { key: "REVIEW_REQUIRED" as const, label: `Da verificare (${counts.review})` },
              { key: "MATCH" as const, label: `Conformi (${counts.matched})` },
            ].map((chip) => {
              const active = statusFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  data-testid={`status-filter-${chip.key}`}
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

          <p className="hidden text-[11px] text-[var(--color-ink-muted)] xl:block">
            Clicca una riga o usa ↑ ↓ e Invio per aprire il confronto dettagliato
          </p>
        </div>
      </div>

      {/* Controlled Horizontal + Sticky Header Scroll Viewport */}
      <div className="max-h-[580px] w-full overflow-auto table-scroll">
        <table
          data-testid="comparison-lines-table"
          className="w-full min-w-[920px] border-collapse text-left text-xs"
        >
          <thead className="sticky top-0 z-10 bg-[var(--color-canvas)] shadow-[inset_0_-1px_0_var(--color-border-default)]">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={
                        sorted === "asc"
                          ? "ascending"
                          : sorted === "desc"
                            ? "descending"
                            : canSort
                              ? "none"
                              : undefined
                      }
                      className="px-1.5 py-2.5 text-[10.5px] font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)] whitespace-nowrap first:pl-2.5 last:pr-3"
                    >
                      {canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex min-h-6 items-center gap-1 rounded px-0.5 hover:text-[var(--color-ink-primary)] cursor-pointer"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === "asc" ? (
                            <ArrowUp className="h-3 w-3 text-[var(--color-brand)]" aria-hidden="true" />
                          ) : sorted === "desc" ? (
                            <ArrowDown className="h-3 w-3 text-[var(--color-brand)]" aria-hidden="true" />
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-50" aria-hidden="true" />
                          )}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody className="divide-y divide-[var(--color-border-subtle)] bg-[var(--color-surface)]">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-12 text-center text-xs text-[var(--color-ink-secondary)]"
                >
                  Nessuna riga corrisponde ai filtri selezionati.
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const line = row.original;
                const isSelected = line.id === selectedLineId;
                return (
                  <React.Fragment key={row.id}>
                    <tr
                      ref={(el) => {
                        rowRefs.current[idx] = el;
                      }}
                      tabIndex={0}
                      data-testid={`comparison-row-${line.sku ?? line.id}`}
                      onClick={() => onSelectLine(line)}
                      onKeyDown={(e) =>
                        handleRowKeyDown(e, idx, line, () => row.toggleExpanded())
                      }
                      className={cn(
                        "cursor-pointer transition-colors focus-visible:bg-[var(--color-brand-soft)]/70 focus-visible:outline-none",
                        isSelected
                          ? "bg-[var(--color-brand-soft)]/60 shadow-[inset_3px_0_0_var(--color-brand)]"
                          : line.status === "DISCREPANCY" || line.status === "ERROR"
                            ? "hover:bg-[var(--color-danger-bg)]/35"
                            : line.status === "REVIEW_REQUIRED"
                              ? "hover:bg-[var(--color-warning-bg)]/35"
                              : "hover:bg-[var(--color-surface-hover)]"
                      )}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td
                          key={cell.id}
                          className={cn(
                            "px-1.5 py-2.5 align-middle first:pl-2.5 last:pr-3",
                            cell.column.id === "anomaly_detail"
                              ? "whitespace-normal"
                              : "whitespace-nowrap"
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>

                    {/* Expandable Inline Detail Row */}
                    {row.getIsExpanded() ? (
                      <tr className="bg-[var(--color-canvas)]/75">
                        <td colSpan={columns.length} className="px-6 py-4">
                          {line.anomalies.length === 0 ? (
                            <p className="text-xs text-[var(--color-success-fg)]">
                              Riga conforme: nessuna anomalia da segnalare tra ordine e conferma.
                            </p>
                          ) : (
                            <div className="space-y-2">
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)]">
                                Dettaglio inline anomalie ({line.anomalies.length})
                              </p>
                              <div className="grid gap-2 md:grid-cols-2">
                                {line.anomalies.map((anom, aIdx) => (
                                  <div
                                    key={`${anom.code}-${aIdx}`}
                                    className="rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] p-3 text-xs"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-semibold text-[var(--color-ink-primary)]">
                                        {getAnomalyLabel(anom.code)} · {getFieldLabel(anom.field)}
                                      </span>
                                      <SeverityBadge severity={anom.severity} />
                                    </div>
                                    <p className="mt-1 text-[var(--color-ink-secondary)]">
                                      {anom.message}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    ) : null}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] bg-[var(--color-canvas)]/50 px-4 py-2.5 text-xs text-[var(--color-ink-secondary)] tabular-nums">
        <span>
          Visualizzate <strong className="text-[var(--color-ink-primary)]">{rows.length}</strong> di{" "}
          {lines.length} righe
        </span>
        <span className="xl:hidden text-[var(--color-ink-secondary)]">
          Scorri la tabella lateralmente · Tocca una riga per i dettagli
        </span>
        <span className="hidden xl:inline">
          Clicca una riga per aprire il pannello laterale di confronto
        </span>
      </div>
    </div>
  );
}
