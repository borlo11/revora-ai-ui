"use client";

import React from "react";
import Link from "next/link";
import { FileDiff } from "lucide-react";
import { BackendOfflinePanel } from "@/components/compare/backend-offline-panel";
import { ActivityTimeline } from "@/components/dashboard/activity-timeline";
import { DiscrepancyBreakdown } from "@/components/dashboard/discrepancy-breakdown";
import { PriceVariations } from "@/components/dashboard/price-variations";
import { ReconciliationLedger } from "@/components/dashboard/reconciliation-ledger";
import { RecentComparisonsTable } from "@/components/dashboard/recent-comparisons-table";
import { ReviewQueue } from "@/components/dashboard/review-queue";
import { SupplierPerformance } from "@/components/dashboard/supplier-performance";
import { useDashboardData } from "@/components/dashboard/use-dashboard-data";
import { DemoDataNotice } from "@/components/status/demo-data-notice";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { mode, backendHealth, serverLoading, useServer, metrics, activity, reviewQueue } = useDashboardData();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3">
            {new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}
          </p>
          <h1 className="mt-1 text-balance text-2xl font-semibold tracking-[-0.03em] text-fg">Panoramica operativa</h1>
          <p className="mt-1 text-pretty text-sm leading-relaxed text-fg-2">
            Stato della riconciliazione tra ordini di acquisto e conferme fornitori.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="outline" size="md" asChild>
            <Link href="/comparisons">Storico confronti</Link>
          </Button>
          <Button variant="primary" size="md" asChild>
            <Link href="/compare">
              <FileDiff className="h-4 w-4" aria-hidden="true" />
              Nuovo confronto
            </Link>
          </Button>
        </div>
      </div>

      {mode === "demo" ? (
        <DemoDataNotice detail="KPI, coda di revisione, fornitori e attività di questa panoramica appartengono al dataset sintetico dimostrativo." />
      ) : backendHealth.state === "offline" ? (
        <BackendOfflinePanel
          title={`Backend locale non connesso (${mode === "pilot" ? "Modalità Pilot" : "Modalità Live Locale"})`}
          description={`La dashboard è collegata al backend API v1 (${backendHealth.url}), ma il servizio non risponde. Avvia il backend locale oppure seleziona la Modalità Demo per esplorare i dati dimostrativi.`}
        />
      ) : mode === "pilot" ? (
        <Alert variant="info" title="Modalità Pilot attiva — Dati reali cifrati in SQLite">
          I KPI provengono dallo storico persistito lato server. La conferma finale resta sempre manuale; nessuna
          modifica viene inviata automaticamente a sistemi ERP.
        </Alert>
      ) : null}

      <ReconciliationLedger {...metrics} loading={serverLoading && !useServer} />

      <div className="grid gap-6 min-[1380px]:grid-cols-12">
        <div className="min-w-0 min-[1380px]:col-span-8">
          <RecentComparisonsTable rows={metrics.rows} loading={serverLoading} />
        </div>
        <div className="min-w-0 min-[1380px]:col-span-4">
          <ReviewQueue items={reviewQueue} totalOpenCount={metrics.openReviewCount} />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <DiscrepancyBreakdown byType={metrics.anomalyChartData} bySeverity={metrics.severityCounts} />
        <SupplierPerformance suppliers={metrics.suppliers} />
        <div className="md:col-span-2 xl:col-span-1">
          <ActivityTimeline events={activity} />
        </div>
      </div>

      <PriceVariations items={metrics.priceVariations} available={!useServer} />
    </div>
  );
}
