import React from "react";
import { formatExactMoney } from "@/lib/presentation/formatters";
import { cn } from "@/lib/utils";

interface LedgerProps {
  total: number;
  matched: number;
  discrepancy: number;
  review: number;
  pendingReview: number | null;
  confirmedByHuman: number | null;
  exposureMixed: boolean;
  exposureCurrency: string | null;
  exposureAmount: string | null;
  excludedNullCount: number;
  loading?: boolean;
}

const SEGMENTS = [
  { key: "matched", label: "Conformi", bar: "bg-ok", dot: "bg-ok" },
  { key: "discrepancy", label: "Con differenze", bar: "bg-bad", dot: "bg-bad" },
  { key: "review", label: "Da verificare", bar: "bg-warn", dot: "bg-warn" },
] as const;

function pct(part: number, total: number) {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

/**
 * Signature element: one ledger that reads as a single reconciliation state —
 * counts on top, the exact distribution as a segmented bar underneath.
 */
export function ReconciliationLedger(props: LedgerProps) {
  const { total, loading } = props;
  const counts = { matched: props.matched, discrepancy: props.discrepancy, review: props.review };
  const other = Math.max(total - props.matched - props.discrepancy - props.review, 0);
  const conformity = pct(props.matched, total);

  const exposureValue = props.exposureMixed
    ? "Valute miste"
    : props.exposureAmount
      ? formatExactMoney(props.exposureAmount, props.exposureCurrency)
      : "—";

  return (
    <section
      aria-labelledby="ledger-title"
      className="overflow-hidden rounded-xl border border-line bg-panel shadow-hair animate-fade-up"
    >
      <h2 id="ledger-title" className="sr-only">
        Stato di riconciliazione
      </h2>
      <dl className="grid grid-cols-2 divide-line-2 md:grid-cols-4 md:divide-x [&>div]:border-line-2 max-md:[&>div:nth-child(-n+2)]:border-b max-md:[&>div:nth-child(odd)]:border-r">
        <div className="flex flex-col gap-1 px-4 py-4 sm:px-5">
          <dt className="text-xs text-fg-2">Documenti analizzati</dt>
          <dd className="font-mono text-2xl font-medium tracking-[-0.03em] text-fg tabular-nums">
            {loading ? <span className="skeleton inline-block h-7 w-12 align-middle" /> : total}
          </dd>
          <dd className="text-[11px] text-fg-3">
            {props.confirmedByHuman != null ? `${props.confirmedByHuman} approvati dall'operatore` : "Coppie ordine / conferma"}
          </dd>
        </div>
        <div className="flex flex-col gap-1 px-4 py-4 sm:px-5">
          <dt className="text-xs text-fg-2">Tasso di conformità</dt>
          <dd className="font-mono text-2xl font-medium tracking-[-0.03em] text-fg tabular-nums">
            {conformity}
            <span className="text-base text-fg-3">%</span>
          </dd>
          <dd className="text-[11px] text-fg-3">{props.matched} documenti senza differenze</dd>
        </div>
        <div className="flex flex-col gap-1 px-4 py-4 sm:px-5">
          <dt className="text-xs text-fg-2">In attesa di revisione</dt>
          <dd className="font-mono text-2xl font-medium tracking-[-0.03em] text-warn-fg tabular-nums">
            {props.pendingReview ?? props.discrepancy + props.review}
          </dd>
          <dd className="text-[11px] text-fg-3">Decisione umana richiesta</dd>
        </div>
        <div className="flex flex-col gap-1 px-4 py-4 sm:px-5">
          <dt className="text-xs text-fg-2">Esposizione prezzo</dt>
          <dd
            className={cn(
              "truncate font-mono text-2xl font-medium tracking-[-0.03em] tabular-nums",
              props.exposureAmount && !props.exposureMixed ? "text-bad-fg" : "text-fg"
            )}
            title={exposureValue}
          >
            {exposureValue}
          </dd>
          <dd className="text-[11px] text-fg-3">
            {props.excludedNullCount > 0
              ? `${props.excludedNullCount} esclusi (non calcolabili)`
              : "Differenza vs. prezzi d'ordine"}
          </dd>
        </div>
      </dl>

      <div className="border-t border-line-2 px-4 py-3.5 sm:px-5">
        <div
          className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-panel-2"
          role="img"
          aria-label={`Distribuzione: ${props.matched} conformi, ${props.discrepancy} con differenze, ${props.review} da verificare su ${total}`}
        >
          {SEGMENTS.map((s) =>
            counts[s.key] > 0 ? (
              <span
                key={s.key}
                className={cn("h-full first:rounded-l-full last:rounded-r-full", s.bar)}
                style={{ width: `${(counts[s.key] / Math.max(total, 1)) * 100}%` }}
              />
            ) : null
          )}
          {other > 0 ? (
            <span className="h-full bg-line-strong" style={{ width: `${(other / total) * 100}%` }} />
          ) : null}
        </div>
        <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-fg-2">
          {SEGMENTS.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span className={cn("h-2 w-2 rounded-[3px]", s.dot)} aria-hidden="true" />
              {s.label}
              <span className="font-mono text-fg tabular-nums">{counts[s.key]}</span>
              <span className="font-mono text-fg-3 tabular-nums">{pct(counts[s.key], total)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
