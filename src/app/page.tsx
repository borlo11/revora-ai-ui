"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Eye,
  Factory,
  FileCheck2,
  FileMinus2,
  FilePlus2,
  FileSearch,
  HardDrive,
  Hash,
  Layers,
  Lock,
  Percent,
  Ruler,
  Scale,
  ShieldCheck,
  Truck,
  UploadCloud,
  UserCheck,
} from "lucide-react";
import { FaqAccordion } from "@/components/landing/faq-accordion";
import { HeroPreview } from "@/components/landing/hero-preview";
import { InteractiveDemoWidget } from "@/components/landing/interactive-demo-widget";
import { TimeSavingsCalculator } from "@/components/landing/time-savings-calculator";
import { MarketingFooter } from "@/components/layout/marketing-footer";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const ANOMALY_TYPES = [
  {
    icon: CircleDollarSign,
    title: "Prezzi differenti",
    severity: "Alta",
    detail: "Rileva aumenti unitari rispetto al prezzo d'ordine ed evidenzia l'esposizione economica da verificare.",
  },
  {
    icon: Layers,
    title: "Quantità errate",
    severity: "Alta",
    detail: "Segnala forniture parziali o eccedenze confermate rispetto al fabbisogno richiesto.",
  },
  {
    icon: CalendarClock,
    title: "Consegne ritardate",
    severity: "Media",
    detail: "Confronta data richiesta e data confermata indicando esattamente i giorni di slittamento.",
  },
  {
    icon: FileMinus2,
    title: "Righe mancanti",
    severity: "Critica",
    detail: "Identifica articoli presenti nell'ordine ma completamente omessi nella conferma ricevuta.",
  },
  {
    icon: FilePlus2,
    title: "Articoli aggiuntivi",
    severity: "Alta",
    detail: "Evidenzia voci extra non ordinate, addebiti imballo o codici aggiunti unilateralmente.",
  },
  {
    icon: Percent,
    title: "Sconti differenti",
    severity: "Media",
    detail: "Confronta le percentuali di sconto concordate con quelle riportate dal fornitore.",
  },
  {
    icon: Ruler,
    title: "Unità di misura incompatibili",
    severity: "Alta",
    detail: "Segnala discrepanze tra PZ, CF, M o KG per evitare errori di conversione in magazzino.",
  },
  {
    icon: Hash,
    title: "Codici articolo ambigui",
    severity: "Media",
    detail: "Intercetta varianti di SKU o codifiche parzialmente difformi che richiedono verifica tecnica.",
  },
  {
    icon: Eye,
    title: "Campi da verificare",
    severity: "Media",
    detail: "Evidenzia date mancanti, diciture 'da confermare' o campi incerti senza forzare assunzioni.",
  },
];

const SECTORS = [
  {
    icon: Factory,
    title: "Manifattura e meccanica",
    description:
      "Ordini multi-riga con componenti critici, scadenze di produzione vincolanti e frequenti variazioni di listino.",
  },
  {
    icon: Building2,
    title: "Distribuzione B2B e grossisti",
    description:
      "Elevato volume giornaliero di conferme d'ordine in cui anche piccole variazioni di sconto o prezzo erodono il margine.",
  },
  {
    icon: Scale,
    title: "Impiantistica e automazione",
    description:
      "Distinte tecniche complesse dove una singola riga mancante o un ritardo di consegna blocca il collaudo finale.",
  },
  {
    icon: Truck,
    title: "Operations e logistica",
    description:
      "Allineamento tempestivo tra ufficio acquisti, ricevimento merci e controllo fatture passive.",
  },
];

const PRICING_TIERS = [
  {
    id: "team",
    name: "Team Acquisti",
    price: "Indicativo · Su richiesta",
    description: "Per piccoli uffici acquisti che vogliono eliminare il controllo manuale su fogli separati.",
    features: [
      "Confronto ordini e conferme (CSV, XLSX, PDF, JSON)",
      "Rilevamento delle 9 tipologie di anomalia",
      "Esportazione report Excel per ogni confronto",
      "Installazione locale o ambiente dedicato",
    ],
    ctaLabel: "Verifica disponibilità",
    highlighted: false,
  },
  {
    id: "operations",
    name: "Operations",
    price: "Indicativo · Su richiesta",
    description: "Per PMI manifatturiere e distributori con più buyer, fornitori ricorrenti e controllo margini.",
    features: [
      "Tutto quanto incluso in Team Acquisti",
      "Storico confronti e monitoraggio per fornitore",
      "Report aggregati su anomalie ricorrenti",
      "Supporto all'onboarding dei formati fornitori",
    ],
    ctaLabel: "Richiedi sessione demo",
    highlighted: true,
  },
  {
    id: "onprem",
    name: "Enterprise / Locale",
    price: "Progetto dedicato",
    description: "Per aziende con requisiti di esecuzione on-premise e futura integrazione ERP via API v1.",
    features: [
      "Esecuzione integralmente on-premise",
      "Accesso documentato al contratto API v1",
      "Configurazione flussi e tracciati personalizzati",
      "Affiancamento IT e sicurezza documentale",
    ],
    ctaLabel: "Esplora architettura locale",
    highlighted: false,
  },
];

export default function LandingPage() {
  const [selectedPlanNotice, setSelectedPlanNotice] = useState<string | null>(null);

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--color-canvas)]">
      <MarketingHeader />

      <main id="main-content" className="flex-1">
        {/* 1. HERO WITH REAL PRODUCT PREVIEW */}
        <section className="border-b border-[var(--color-border-default)] bg-[var(--color-surface)]">
          <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-20 lg:pt-16">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-default)] bg-[var(--color-canvas)] px-3 py-1 text-[11px] sm:text-xs font-medium text-[var(--color-ink-secondary)]">
                <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-[var(--color-brand)]" aria-hidden="true" />
                <span>Verifica ordini di acquisto e conferme fornitori</span>
              </div>

              <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-[var(--color-ink-primary)] sm:text-5xl sm:leading-[1.12] [text-wrap:balance]">
                Scopri cosa cambia nelle conferme dei tuoi fornitori.
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[var(--color-ink-secondary)] sm:text-lg">
                Confronta ordini di acquisto e conferme ricevute. Individua differenze di prezzo,
                quantità e consegna prima che diventino problemi operativi.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Button variant="primary" size="lg" asChild>
                  <Link href="/demo">
                    Prova la demo
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link href="#come-funziona">Guarda come funziona</Link>
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[var(--color-ink-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" aria-hidden="true" />
                  Controllo finale sempre all&apos;operatore
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" aria-hidden="true" />
                  CSV, XLSX, PDF e JSON
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" aria-hidden="true" />
                  Demo locale senza registrazione
                </span>
              </div>
            </div>

            <div className="mt-12">
              <HeroPreview />
            </div>
          </div>
        </section>

        {/* 2. PROBLEMA AZIENDALE */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand)]">
                Il problema operativo
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)] sm:text-3xl">
                Le variazioni non dichiarate emergono troppo tardi.
              </h2>
              <p className="mt-3 text-sm leading-6 text-[var(--color-ink-secondary)]">
                Ogni giorno i fornitori inviano conferme d&apos;ordine via email con piccoli
                scostamenti rispetto all&apos;ordine inviato. Controllare manualmente ogni riga è
                lento e soggetto a sviste, soprattutto sotto pressione operativa.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              <Card>
                <CardContent className="p-6">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] text-[var(--color-danger-fg)]">
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-[var(--color-ink-primary)]">
                    Scostamenti di prezzo scoperti in fattura
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
                    Un aumento di pochi decimi su una fornitura ricorrente o uno sconto ridotto
                    passano inosservati alla ricezione della conferma e generano contestazioni
                    amministrative settimane dopo.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] text-[var(--color-warning-fg)]">
                    <CalendarClock className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-[var(--color-ink-primary)]">
                    Ritardi e quantità parziali non presidiati
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
                    Una consegna spostata di 9 giorni o una riga confermata per 450 metri invece di
                    500 impattano la pianificazione di reparto se non vengono intercettati subito.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface-subtle)] text-[var(--color-ink-primary)]">
                    <FileSearch className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-[var(--color-ink-primary)]">
                    Tempo del team acquisti assorbito da verifiche ripetitive
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
                    Buyer e back-office controllano decine di righe conformi per trovare le poche
                    eccezioni che richiedono una chiamata al fornitore o una rettifica d&apos;ordine.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* 3. PROCESSO IN TRE PASSAGGI */}
        <section
          id="come-funziona"
          className="border-y border-[var(--color-border-default)] bg-[var(--color-surface)] py-16 lg:py-20 scroll-mt-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand)]">
                Flusso di lavoro
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)] sm:text-3xl">
                Dal caricamento alla decisione in tre passaggi chiari.
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: "01",
                  icon: UploadCloud,
                  title: "Carica i due documenti",
                  body: "Trascina l'ordine di acquisto e la conferma del fornitore in CSV, XLSX, PDF o JSON. Validazione immediata di formato e integrità.",
                },
                {
                  step: "02",
                  icon: FileSearch,
                  title: "Confronto riga per riga",
                  body: "Il motore confronta codici, descrizioni, quantità, unità di misura, prezzi, sconti e date di consegna, separando le righe conformi dalle anomalie.",
                },
                {
                  step: "03",
                  icon: UserCheck,
                  title: "Revisione ed esportazione",
                  body: "L'operatore esamina solo ciò che è cambiato tramite il pannello comparativo laterale ed esporta il prospetto strutturato in Excel.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-canvas)]/60 p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-[var(--color-brand)]">
                        PASSAGGIO {item.step}
                      </span>
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] text-[var(--color-ink-primary)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-[var(--color-ink-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
                      {item.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. TIPOLOGIE DI ANOMALIE */}
        <section id="anomalie" className="py-16 lg:py-20 scroll-mt-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand)]">
                  Copertura controlli
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)] sm:text-3xl">
                  Nove categorie di scostamento classificate con chiarezza.
                </h2>
                <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                  Ogni anomalia è accompagnata da etichetta testuale, gravità, campo interessato e
                  valori a confronto.
                </p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/comparisons/cmp_003">Vedi caso complesso</Link>
              </Button>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ANOMALY_TYPES.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.title} className="transition-colors hover:border-[var(--color-border-strong)]">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border-default)] bg-[var(--color-canvas)] text-[var(--color-ink-primary)]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <Badge
                          variant={
                            item.severity === "Critica" || item.severity === "Alta"
                              ? "danger"
                              : "warning"
                          }
                        >
                          Priorità {item.severity.toLowerCase()}
                        </Badge>
                      </div>
                      <h3 className="mt-3.5 text-sm font-semibold text-[var(--color-ink-primary)]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-5 text-[var(--color-ink-secondary)]">
                        {item.detail}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. DIMOSTRAZIONE INTERATTIVA */}
        <section
          id="dimostrazione"
          className="border-y border-[var(--color-border-default)] bg-[var(--color-surface)] py-16 lg:py-20 scroll-mt-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand)]">
                Dimostrazione interattiva
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)] sm:text-3xl">
                Esplora tre scenari completi direttamente qui.
              </h2>
              <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                Alterna conferma con anomalie, conferma conforme e conferma da verificare. Tutti gli
                esempi mostrati utilizzano dati dimostrativi dichiarati.
              </p>
            </div>

            <div className="mt-8">
              <InteractiveDemoWidget />
            </div>
          </div>
        </section>

        {/* 6. SETTORI DI APPLICAZIONE */}
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand)]">
                Contesti applicativi
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)] sm:text-3xl">
                Progettato per aziende con acquisti ricorrenti e distinte articolate.
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SECTORS.map((sector) => {
                const Icon = sector.icon;
                return (
                  <Card key={sector.title}>
                    <CardContent className="p-5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 text-sm font-semibold text-[var(--color-ink-primary)]">
                        {sector.title}
                      </h3>
                      <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
                        {sector.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. CALCOLATORE DEL TEMPO RISPARMIATO */}
        <section
          id="calcolatore"
          className="border-y border-[var(--color-border-default)] bg-[var(--color-surface)] py-16 lg:py-20 scroll-mt-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand)]">
                Stima operativa
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)] sm:text-3xl">
                Calcolatore del tempo di verifica.
              </h2>
              <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                Valuta quanto tempo il team acquisti impegna oggi nel confronto riga per riga tra
                ordini e conferme fornitori.
              </p>
            </div>

            <div className="mt-8">
              <TimeSavingsCalculator />
            </div>
          </div>
        </section>

        {/* 8. SICUREZZA E GESTIONE DOCUMENTALE */}
        <section id="sicurezza" className="py-16 lg:py-20 scroll-mt-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand)]">
                Sicurezza e governo del dato
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)] sm:text-3xl">
                Trasparenza totale su documenti, calcoli e controllo umano.
              </h2>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              <Card>
                <CardContent className="p-6">
                  <HardDrive className="h-5 w-5 text-[var(--color-brand)]" aria-hidden="true" />
                  <h3 className="mt-4 text-sm font-semibold text-[var(--color-ink-primary)]">
                    Architettura eseguibile in locale
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
                    Frontend e backend dialogano sulla rete locale senza dipendere da servizi cloud
                    esterni obbligatori o API a pagamento.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <ShieldCheck className="h-5 w-5 text-[var(--color-brand)]" aria-hidden="true" />
                  <h3 className="mt-4 text-sm font-semibold text-[var(--color-ink-primary)]">
                    Nessuna modifica silenziosa degli importi
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
                    Prezzi e quantità sono trattati come stringhe decimali esatte provenienti dal
                    motore di confronto; i casi ambigui vengono marcati &ldquo;Da verificare&rdquo;.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <Lock className="h-5 w-5 text-[var(--color-brand)]" aria-hidden="true" />
                  <h3 className="mt-4 text-sm font-semibold text-[var(--color-ink-primary)]">
                    Decisione finale sempre presidiata
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
                    Il software supporta il controllo evidenziando ogni scostamento senza mai
                    sostituirsi all&apos;approvazione del buyer o dell&apos;amministrazione.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* 9. PREZZI INDICATIVI */}
        <section
          id="prezzi"
          className="border-y border-[var(--color-border-default)] bg-[var(--color-surface)] py-16 lg:py-20 scroll-mt-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand)]">
                Modello commerciale
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)] sm:text-3xl">
                Piani indicativi per dimensione operativa.
              </h2>
              <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                Nessun pagamento o sottoscrizione è attivo in questa versione dimostrativa locale.
                Le configurazioni seguenti rappresentano lo schema commerciale di riferimento.
              </p>
            </div>

            {selectedPlanNotice ? (
              <div className="mt-6">
                <Alert variant="info" title="Funzione commerciale non attiva nella demo locale">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span>{selectedPlanNotice}</span>
                    <div className="flex items-center gap-2">
                      <Button variant="primary" size="sm" asChild>
                        <Link href="/demo">Apri la demo guidata</Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedPlanNotice(null)}
                      >
                        Chiudi
                      </Button>
                    </div>
                  </div>
                </Alert>
              </div>
            ) : null}

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {PRICING_TIERS.map((tier) => (
                <Card
                  key={tier.id}
                  className={
                    tier.highlighted
                      ? "border-[var(--color-brand)] ring-1 ring-[var(--color-brand)]/20"
                      : undefined
                  }
                >
                  <CardContent className="flex h-full flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-semibold text-[var(--color-ink-primary)]">
                          {tier.name}
                        </h3>
                        {tier.highlighted ? <Badge variant="brand">Più richiesto in PMI</Badge> : null}
                      </div>
                      <p className="mt-3 text-xl font-semibold tracking-tight text-[var(--color-ink-primary)]">
                        {tier.price}
                      </p>
                      <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
                        {tier.description}
                      </p>

                      <ul className="mt-5 space-y-2.5 border-t border-[var(--color-border-subtle)] pt-5 text-xs text-[var(--color-ink-primary)]">
                        {tier.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-success)]"
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-4">
                      <Button
                        variant={tier.highlighted ? "primary" : "outline"}
                        className="w-full"
                        onClick={() =>
                          setSelectedPlanNotice(
                            `Il piano "${tier.name}" è una configurazione commerciale indicativa: in questa demo locale non sono presenti pagamenti né invii a servizi esterni. Puoi testare subito il prodotto dalla demo guidata.`
                          )
                        }
                      >
                        {tier.ctaLabel}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 10. FAQ */}
        <section id="faq" className="py-16 lg:py-20 scroll-mt-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand)]">
                Domande frequenti
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)] sm:text-3xl">
                Chiarimenti operativi e tecnici.
              </h2>
            </div>

            <div className="mt-8">
              <FaqAccordion />
            </div>
          </div>
        </section>

        {/* 11. CTA FINALE */}
        <section className="pb-16 lg:pb-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-inverse)] px-6 py-12 text-white shadow-[var(--shadow-elevated)] sm:px-12">
              <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <h2 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                    Valuta Revora AI con uno scenario reale in meno di due minuti.
                  </h2>
                  <p className="mt-2 text-sm text-slate-300">
                    Avvia la demo guidata con i tre scenari dimostrativi oppure collega il tuo
                    backend locale API v1 per testare documenti reali.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" size="lg" asChild>
                    <Link href="/demo">
                      Apri la demo guidata
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:border-white/40 hover:text-white"
                    asChild
                  >
                    <Link href="/compare">Nuovo confronto</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
