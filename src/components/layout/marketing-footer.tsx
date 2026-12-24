import React from "react";
import Link from "next/link";
import { ProcurementMark } from "@/components/brand/procurement-mark";

export function MarketingFooter() {
  return (
    <footer className="border-t border-[var(--color-border-default)] bg-[var(--color-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <ProcurementMark size={24} />
              <span className="text-sm font-semibold text-[var(--color-ink-primary)]">
                Procurement AI
              </span>
            </div>
            <p className="mt-3 max-w-md text-xs leading-5 text-[var(--color-ink-secondary)]">
              Software di verifica operativa tra ordini di acquisto e conferme d&apos;ordine dei
              fornitori. Versione dimostrativa locale collegabile al backend API v1 su porta 18311.
            </p>
            <p className="mt-3 text-xs text-[var(--color-ink-muted)]">
              Nessun invio dati a servizi esterni · Nessun pagamento attivo in questa versione.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-primary)]">
              Applicazione
            </h2>
            <ul className="mt-3 space-y-2 text-xs text-[var(--color-ink-secondary)]">
              <li>
                <Link href="/demo" className="hover:text-[var(--color-ink-primary)]">
                  Demo guidata
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[var(--color-ink-primary)]">
                  Dashboard operativa
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[var(--color-ink-primary)]">
                  Nuovo confronto
                </Link>
              </li>
              <li>
                <Link href="/comparisons/cmp_001" className="hover:text-[var(--color-ink-primary)]">
                  Risultato PO-2026-001
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-primary)]">
              Sezioni
            </h2>
            <ul className="mt-3 space-y-2 text-xs text-[var(--color-ink-secondary)]">
              <li>
                <Link href="/#come-funziona" className="hover:text-[var(--color-ink-primary)]">
                  Processo in 3 passaggi
                </Link>
              </li>
              <li>
                <Link href="/#anomalie" className="hover:text-[var(--color-ink-primary)]">
                  Tipologie di anomalie
                </Link>
              </li>
              <li>
                <Link href="/#sicurezza" className="hover:text-[var(--color-ink-primary)]">
                  Sicurezza documentale
                </Link>
              </li>
              <li>
                <Link href="/settings" className="hover:text-[var(--color-ink-primary)]">
                  Impostazioni locali
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[var(--color-border-subtle)] pt-6 text-xs text-[var(--color-ink-muted)] sm:flex-row sm:items-center">
          <p>Procurement AI · Edizione Dimostrativa Locale v0.2.0</p>
          <p>Lingua interfaccia: Italiano (struttura predisposta per estensione EN)</p>
        </div>
      </div>
    </footer>
  );
}
