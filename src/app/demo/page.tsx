"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  LayoutDashboard,
  RefreshCw,
  Server,
  UploadCloud,
} from "lucide-react";
import { MarketingFooter } from "@/components/layout/marketing-footer";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { DemoDataNotice } from "@/components/status/demo-data-notice";
import { StatusBadge } from "@/components/status/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_EXAMPLE_MAP, DEMO_EXAMPLES } from "@/lib/fixtures/demo-catalog";
import { formatExactMoney } from "@/lib/presentation/formatters";
import { useApp } from "@/lib/state/app-context";

export default function GuidedDemoPage() {
  const router = useRouter();
  const { mode, setMode, backendHealth, refreshBackendHealth } = useApp();

  const handleOpenDemoPath = (href: string) => {
    setMode("demo");
    router.push(href);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--color-canvas)]">
      <MarketingHeader />

      <main id="main-content" className="flex-1 py-10 lg:py-14">
        <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div className="min-w-0 flex-1 max-w-2xl">
              <Badge variant="brand">Accesso demo guidata</Badge>
              <h1 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[var(--color-ink-primary)]">
                Esplora Procurement AI in modalità guidata.
              </h1>
              <p className="mt-2 text-sm leading-6 text-[var(--color-ink-secondary)]">
                Nessuna registrazione o credenziale richiesta. Scegli se navigare gli scenari
                dimostrativi sintetici oppure collegarti direttamente al backend locale API v1 su{" "}
                <code className="rounded bg-[var(--color-surface-subtle)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-ink-primary)]">
                  {backendHealth.url}
                </code>
                .
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <Button variant="primary" size="md" onClick={() => handleOpenDemoPath("/dashboard")}>
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Entra nella dashboard demo
              </Button>
              <Button variant="outline" size="md" asChild>
                <Link href="/compare">
                  <UploadCloud className="h-4 w-4" aria-hidden="true" />
                  Nuovo confronto
                </Link>
              </Button>
            </div>
          </div>

          <DemoDataNotice detail="Gli scenari presenti in questa pagina utilizzano dati sintetici controllati per illustrare il comportamento del software senza richiedere il backend attivo." />

          {/* Mode & Backend Diagnostic Cards */}
          <div className="grid gap-5 md:grid-cols-2">
            <Card className={mode === "demo" ? "border-[var(--color-brand)] ring-1 ring-[var(--color-brand)]/20" : undefined}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4 text-[var(--color-warning)]" aria-hidden="true" />
                    Modalità Demo (Fixture locali)
                  </CardTitle>
                  {mode === "demo" ? <Badge variant="brand">Attiva</Badge> : null}
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-xs leading-5 text-[var(--color-ink-secondary)]">
                <p>
                  Ideale per presentazioni commerciali e test dell&apos;interfaccia. Include lo
                  scenario condiviso <strong className="font-mono text-[var(--color-ink-primary)]">PO-2026-001</strong>,
                  uno scenario conforme e un caso complesso con campi da verificare.
                </p>
                <Button
                  variant={mode === "demo" ? "subtle" : "outline"}
                  size="sm"
                  onClick={() => setMode("demo")}
                >
                  {mode === "demo" ? "Modalità Demo selezionata" : "Attiva Modalità Demo"}
                </Button>
              </CardContent>
            </Card>

            <Card className={mode === "live" ? "border-[var(--color-brand)] ring-1 ring-[var(--color-brand)]/20" : undefined}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2">
                    <Server className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                    Modalità Live Locale (Porta 18311)
                  </CardTitle>
                  <Badge
                    variant={
                      backendHealth.state === "online"
                        ? "success"
                        : backendHealth.state === "checking"
                          ? "info"
                          : "danger"
                    }
                  >
                    {backendHealth.state === "online"
                      ? `Online (${backendHealth.version ?? "v1"})`
                      : backendHealth.state === "checking"
                        ? "Verifica..."
                        : "Offline"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-xs leading-5 text-[var(--color-ink-secondary)]">
                <p>
                  Invia documenti reali (CSV, XLSX, PDF, JSON) a{" "}
                  <code className="font-mono text-[var(--color-ink-primary)]">{backendHealth.url}</code>.
                  Nessun fallback silenzioso verso i dati dimostrativi se il backend è spento.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant={mode === "live" ? "primary" : "outline"}
                    size="sm"
                    onClick={() => {
                      setMode("live");
                      router.push("/compare");
                    }}
                  >
                    Usa Live Locale
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void refreshBackendHealth()}
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Verifica stato
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 3 Guided Scenarios */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--color-ink-primary)]">
                Scenari preconfigurati per la dimostrazione
              </h2>
              <p className="text-xs text-[var(--color-ink-secondary)]">
                Seleziona uno scenario per aprire direttamente la schermata di risultato dettagliato.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              {DEMO_EXAMPLES.map((example) => {
                const cmp = DEMO_EXAMPLE_MAP[example.id]!;
                return (
                  <Card key={example.id} className="flex flex-col justify-between">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-[11px] text-[var(--color-ink-secondary)]">
                            {cmp.purchase_order_number} / {cmp.confirmation_number}
                          </p>
                          <CardTitle className="mt-1">{example.name}</CardTitle>
                        </div>
                        <StatusBadge status={cmp.status} scope="document" />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4 text-xs text-[var(--color-ink-secondary)]">
                      <p className="leading-5">{example.description}</p>
                      <div className="grid grid-cols-3 gap-2 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] p-3 text-center tabular-nums">
                        <div>
                          <div className="text-[11px] text-[var(--color-ink-secondary)]">Righe</div>
                          <div className="mt-0.5 text-sm font-semibold text-[var(--color-ink-primary)]">
                            {cmp.summary.total_lines}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-[var(--color-ink-secondary)]">Anomalie</div>
                          <div className="mt-0.5 text-sm font-semibold text-[var(--color-danger-fg)]">
                            {cmp.summary.discrepancy_lines}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-[var(--color-ink-secondary)]">Verifica</div>
                          <div className="mt-0.5 text-sm font-semibold text-[var(--color-warning-fg)]">
                            {cmp.summary.review_lines}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span>Esposizione variazioni prezzo:</span>
                        <strong className="font-mono font-semibold tabular-nums text-[var(--color-ink-primary)]">
                          {formatExactMoney(cmp.summary.price_exposure, cmp.currency)}
                        </strong>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <span className="text-[11px] text-[var(--color-ink-secondary)]">
                        {cmp.supplier_name}
                      </span>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleOpenDemoPath(`/comparisons/${cmp.comparison_id}`)}
                      >
                        Apri risultato
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </section>

          {/* Guided Walkthrough Steps */}
          <Card>
            <CardHeader>
              <CardTitle>Percorso consigliato per una dimostrazione B2B (5 minuti)</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              {[
                {
                  title: "1. Panoramica operativa",
                  desc: "Mostra i KPI sui confronti effettuati, la distribuzione anomalie per tipologia e i fornitori da monitorare.",
                  href: "/dashboard",
                  cta: "Apri Panoramica",
                },
                {
                  title: "2. Risultato PO-2026-001",
                  desc: "Attiva 'Mostra solo anomalie', esplora la riga A120 (+70,00 €) e apri il pannello comparativo laterale.",
                  href: "/comparisons/cmp_001",
                  cta: "Ispeziona PO-2026-001",
                },
                {
                  title: "3. Nuovo confronto e Live Mode",
                  desc: "Dimostra il drag & drop dei due documenti e la gestione trasparente del backend locale API v1.",
                  href: "/compare",
                  cta: "Apri Nuovo confronto",
                },
              ].map((step) => (
                <div
                  key={step.title}
                  className="flex flex-col justify-between rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)]/70 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink-primary)]">
                      <CheckCircle2 className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                      {step.title}
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-[var(--color-ink-secondary)]">
                      {step.desc}
                    </p>
                  </div>
                  <div className="mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenDemoPath(step.href)}
                    >
                      {step.cta}
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
