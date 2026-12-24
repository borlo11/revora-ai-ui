import React from "react";
import { InfoTooltip, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatExactMoney } from "@/lib/presentation/formatters";
import type { ReviewDecisionBreakdown } from "@/lib/presentation/review-state";
import { cn } from "@/lib/utils";

interface LedgerProps {
  total: number;
  matched: number;
  discrepancy: number;
  review: number;
  openReviewCount: number;
  reviewBreakdown: ReviewDecisionBreakdown;
  pendingReview: number | null;
  confirmedByHuman: number | null;
  exposureMixed: boolean;
  exposureCurrency: string | null;
  exposureAmount: string | null;
  excludedNullCount: number;
  loading?: boolean;
}

const SEGMENTS = [
  { key: "matched", label: "Conformi (auto)", bar: "bg-ok", dot: "bg-ok" },
  { key: "discrepancy", label: "Con differenze", bar: "bg-bad", dot: "bg-bad" },
  { key: "review", label: "Da verificare", bar: "bg-warn", dot: "bg-warn" },
] as const;

function pct(part: number, total: number) {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

/**
 * Signature element: one unified reconciliation ledger separating
 * automatic engine conformity from human operator review sign-off.
 */
export function ReconciliationLedger(props: LedgerProps) {
  const { total, loading, reviewBreakdown } = props;
  const counts = { matched: props.matched, discrepancy: props.discrepancy, review: props.review };
  const other = Math.max(total - props.matched - props.discrepancy - props.review, 0);
  const conformity = pct(props.matched, total);

  const exposureValue = props.exposureMixed
    ? "Valute miste"
    : props.exposureAmount
      ? formatExactMoney(props.exposureAmount, props.exposureCurrency)
      : "—";

  const openDetailParts: string[] = [];
  if (reviewBreakdown.pending > 0) openDetailParts.push(`${reviewBreakdown.pending} in attesa`);
  if (reviewBreakdown.needsInfo > 0) openDetailParts.push(`${reviewBreakdown.needsInfo} info`);
  if (reviewBreakdown.disputed > 0) {
    openDetailParts.push(
      `${reviewBreakdown.disputed} ${reviewBreakdown.disputed === 1 ? "contestato" : "contestati"}`
    );
  }
  const openSubtitle =
    openDetailParts.length > 0 ? openDetailParts.join(" · ") : "Tutte le revisioni chiuse";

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
          <dt className="flex items-center justify-between gap-1 text-xs font-medium text-fg-2">
            <span>Documenti analizzati</span>
            <InfoTooltip
              label="Informazioni su documenti analizzati e approvazioni umane"
              content="Totale coppie ordine/conferma analizzate. L'approvazione dell'operatore è sempre distinta dalla conformità automatica."
            />
          </dt>
          <dd className="font-mono text-[26px] font-semibold leading-tight tracking-[-0.03em] text-fg tabular-nums">
            {loading ? <span className="skeleton inline-block h-7 w-12 align-middle" /> : total}
          </dd>
          <dd className="text-[11px] text-fg-3">
            {props.confirmedByHuman != null
              ? `${props.confirmedByHuman} approvati dall'operatore`
              : "Coppie ordine / conferma"}
          </dd>
        </div>

        <div className="flex flex-col gap-1 px-4 py-4 sm:px-5">
          <dt className="flex items-center justify-between gap-1 text-xs font-medium text-fg-2">
            <span>Conformità automatica</span>
            <InfoTooltip
              label="Informazioni sulla conformità automatica"
              content="Percentuale di documenti senza differenze rilevate dal motore di confronto. Non sostituisce la conferma finale umana."
            />
          </dt>
          <dd className="font-mono text-[26px] font-semibold leading-tight tracking-[-0.03em] text-fg tabular-nums">
            {loading ? (
              <span className="skeleton inline-block h-7 w-16 align-middle" />
            ) : (
              <>
                {conformity}
                <span className="text-base font-medium text-fg-3">%</span>
              </>
            )}
          </dd>
          <dd className="text-[11px] text-fg-3">
            {props.matched} {props.matched === 1 ? "documento" : "documenti"} senza differenze
          </dd>
        </div>

        <div className="flex flex-col gap-1 px-4 py-4 sm:px-5">
          <dt className="flex items-center justify-between gap-1 text-xs font-medium text-fg-2">
            <span>Revisioni aperte</span>
            <InfoTooltip
              label="Informazioni sulle revisioni aperte"
              content="Confronti non ancora chiusi con approvazione operatore (in attesa, richieste chiarimenti o contestati). Allineato al contatore nella barra laterale."
            />
          </dt>
          <dd
            data-testid="ledger-open-reviews"
            className={cn(
              "font-mono text-[26px] font-semibold leading-tight tracking-[-0.03em] tabular-nums",
              props.openReviewCount > 0 ? "text-warn-fg" : "text-ok-fg"
            )}
          >
            {loading ? (
              <span className="skeleton inline-block h-7 w-10 align-middle" />
            ) : (
              props.openReviewCount
            )}
          </dd>
          <dd className="text-[11px] text-fg-3">{openSubtitle}</dd>
        </div>

        <div className="flex flex-col gap-1 px-4 py-4 sm:px-5">
          <dt className="flex items-center justify-between gap-1 text-xs font-medium text-fg-2">
            <span>Esposizione prezzo</span>
            <InfoTooltip
              label="Informazioni sul calcolo esposizione prezzo"
              content="Somma decimale esatta delle variazioni di prezzo confermate rispetto all'ordine. Le valute miste o non calcolabili non vengono sommate."
            />
          </dt>
          <dd
            className={cn(
              "truncate font-mono text-[26px] font-semibold leading-tight tracking-[-0.03em] tabular-nums",
              props.exposureAmount &&
                props.exposureAmount !== "0.00" &&
                props.exposureAmount !== "0" &&
                !props.exposureMixed
                ? "text-bad-fg"
                : "text-fg"
            )}
            title={exposureValue}
          >
            {loading ? <span className="skeleton inline-block h-7 w-24 align-middle" /> : exposureValue}
          </dd>
          <dd className="text-[11px] text-fg-3">
            {props.excludedNullCount > 0
              ? `${props.excludedNullCount} ${props.excludedNullCount === 1 ? "escluso (non calcolabile)" : "esclusi (non calcolabili)"}`
              : "Differenza vs. prezzi d'ordine"}
          </dd>
        </div>
      </dl>

      <div className="border-t border-line-2 px-4 py-3.5 sm:px-5">
        <div
          className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-panel-2"
          role="img"
          aria-label={`Distribuzione automatica: ${props.matched} conformi, ${props.discrepancy} con differenze, ${props.review} da verificare su ${total}`}
        >
          {SEGMENTS.map((s) =>
            counts[s.key] > 0 ? (
              <Tooltip key={s.key}>
                <TooltipTrigger asChild>
                  <span
                    className={cn(
                      "h-full transition-opacity hover:opacity-85 first:rounded-l-full last:rounded-r-full",
                      s.bar
                    )}
                    style={{ width: `${(counts[s.key] / Math.max(total, 1)) * 100}%` }}
                  />
                </TooltipTrigger>
                <TooltipContent side="top">
                  {s.label}: <span className="font-mono font-semibold">{counts[s.key]}</span> ({pct(counts[s.key], total)}%)
                </TooltipContent>
              </Tooltip>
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
              <span>{s.label}</span>
              <span className="font-mono font-medium text-fg tabular-nums">{counts[s.key]}</span>
              <span className="font-mono text-fg-3 tabular-nums">{pct(counts[s.key], total)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
