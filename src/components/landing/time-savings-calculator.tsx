"use client";

import React, { useMemo, useState } from "react";
import { Clock, FileSpreadsheet, Layers } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

/**
 * Transparent, assumption-explicit time savings calculator.
 * Never claims unverified recovered revenue or guaranteed ROI percentages.
 */
export function TimeSavingsCalculator() {
  const [confirmationsPerMonth, setConfirmationsPerMonth] = useState(180);
  const [avgLinesPerOrder, setAvgLinesPerOrder] = useState(12);
  const [manualMinutesPerDoc, setManualMinutesPerDoc] = useState(9);

  const estimates = useMemo(() => {
    const manualMinutesMonthly = confirmationsPerMonth * manualMinutesPerDoc;
    const manualHoursMonthly = manualMinutesMonthly / 60;
    // Conservative structured review assumption: 1.5 minutes baseline + 0.08 min per line for exception checks
    const assistedMinutesPerDoc = Math.min(
      manualMinutesPerDoc * 0.6,
      1.5 + avgLinesPerOrder * 0.08
    );
    const assistedHoursMonthly = (confirmationsPerMonth * assistedMinutesPerDoc) / 60;
    const estimatedSavedHoursMonthly = Math.max(0, manualHoursMonthly - assistedHoursMonthly);
    const estimatedSavedHoursYearly = estimatedSavedHoursMonthly * 12;
    const totalLinesCheckedMonthly = confirmationsPerMonth * avgLinesPerOrder;

    return {
      manualHoursMonthly,
      assistedHoursMonthly,
      estimatedSavedHoursMonthly,
      estimatedSavedHoursYearly,
      totalLinesCheckedMonthly,
      assistedMinutesPerDoc,
    };
  }, [confirmationsPerMonth, avgLinesPerOrder, manualMinutesPerDoc]);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-7">
        <CardContent className="space-y-6 p-6">
          <div>
            <h3 className="text-base font-semibold text-[var(--color-ink-primary)]">
              Parametri del tuo ufficio acquisti
            </h3>
            <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
              Adatta i volumi mensili per stimare l&apos;impatto sul tempo di controllo documentale.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="calc-docs" className="font-medium text-[var(--color-ink-primary)]">
                  Conferme d&apos;ordine ricevute al mese
                </label>
                <span className="font-mono text-sm font-semibold tabular-nums text-[var(--color-brand)]">
                  {confirmationsPerMonth} doc/mese
                </span>
              </div>
              <input
                id="calc-docs"
                type="range"
                min={20}
                max={1000}
                step={10}
                value={confirmationsPerMonth}
                onChange={(e) => setConfirmationsPerMonth(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[var(--color-surface-subtle)] accent-[var(--color-brand)]"
              />
              <div className="mt-1 flex justify-between text-[11px] tabular-nums text-[var(--color-ink-muted)]">
                <span>20</span>
                <span>500</span>
                <span>1.000</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="calc-lines" className="font-medium text-[var(--color-ink-primary)]">
                  Righe articolo medie per ordine
                </label>
                <span className="font-mono text-sm font-semibold tabular-nums text-[var(--color-brand)]">
                  {avgLinesPerOrder} righe
                </span>
              </div>
              <input
                id="calc-lines"
                type="range"
                min={2}
                max={60}
                step={1}
                value={avgLinesPerOrder}
                onChange={(e) => setAvgLinesPerOrder(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[var(--color-surface-subtle)] accent-[var(--color-brand)]"
              />
              <div className="mt-1 flex justify-between text-[11px] tabular-nums text-[var(--color-ink-muted)]">
                <span>2</span>
                <span>30</span>
                <span>60</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="calc-mins" className="font-medium text-[var(--color-ink-primary)]">
                  Tempo medio controllo manuale per conferma
                </label>
                <span className="font-mono text-sm font-semibold tabular-nums text-[var(--color-brand)]">
                  {manualMinutesPerDoc} min
                </span>
              </div>
              <input
                id="calc-mins"
                type="range"
                min={3}
                max={25}
                step={1}
                value={manualMinutesPerDoc}
                onChange={(e) => setManualMinutesPerDoc(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[var(--color-surface-subtle)] accent-[var(--color-brand)]"
              />
              <div className="mt-1 flex justify-between text-[11px] tabular-nums text-[var(--color-ink-muted)]">
                <span>3 min</span>
                <span>14 min</span>
                <span>25 min</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-5 bg-[var(--color-ink-primary)] text-white border-[var(--color-ink-primary)]">
        <CardContent className="flex h-full flex-col justify-between p-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-300">
              Stima operativa indicativa
            </p>
            <div className="mt-4">
              <p className="text-xs text-slate-300">Tempo potenzialmente recuperabile al mese</p>
              <p
                data-testid="calculator-saved-hours"
                className="mt-1 text-4xl font-semibold tracking-tight tabular-nums text-white"
              >
                {estimates.estimatedSavedHoursMonthly.toFixed(1).replace(".", ",")} ore
              </p>
              <p className="mt-1 text-xs tabular-nums text-slate-300">
                Circa {Math.round(estimates.estimatedSavedHoursYearly)} ore/anno dedicate alla
                verifica manuale ripetitiva
              </p>
            </div>

            <div className="mt-6 space-y-3 border-t border-white/15 pt-5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-300">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Controllo manuale attuale
                </span>
                <span className="font-mono font-semibold tabular-nums text-white">
                  {estimates.manualHoursMonthly.toFixed(1).replace(".", ",")} h/mese
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-300">
                  <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                  Revisione focalizzata sulle anomalie
                </span>
                <span className="font-mono font-semibold tabular-nums text-emerald-300">
                  {estimates.assistedHoursMonthly.toFixed(1).replace(".", ",")} h/mese
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-300">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  Righe controllate mensilmente
                </span>
                <span className="font-mono font-semibold tabular-nums text-white">
                  {estimates.totalLinesCheckedMonthly.toLocaleString("it-IT")}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-6 rounded-lg bg-white/10 p-3 text-[11px] leading-4 text-slate-200">
            Nota metodologica: calcolo puramente indicativo basato sui parametri inseriti
            (ipotesi di revisione assistita pari a{" "}
            {estimates.assistedMinutesPerDoc.toFixed(1).replace(".", ",")} min/documento). Il
            risparmio effettivo dipende dalla qualità dei documenti e dal numero di eccezioni.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
