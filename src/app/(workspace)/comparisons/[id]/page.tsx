"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FlaskConical } from "lucide-react";
import { BackendOfflinePanel } from "@/components/compare/backend-offline-panel";
import { ComparisonDetailView } from "@/components/comparison/comparison-detail-view";
import { Alert, Skeleton } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { procurementApi, ProcurementApiError } from "@/lib/api/client";
import { getDemoComparisonById } from "@/lib/fixtures/demo-catalog";
import { useApp } from "@/lib/state/app-context";
import type { ComparisonResponse } from "@/lib/types/api";

export default function ComparisonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { mode, isBackendMode, setMode, apiBaseUrl, getComparisonRecord, addLiveComparison } = useApp();

  const cachedRecord = getComparisonRecord(id);
  const demoFallbackCandidate = getDemoComparisonById(id);

  const [liveData, setLiveData] = useState<ComparisonResponse | null>(
    cachedRecord?.source === "live" ? cachedRecord.data : null
  );
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<{
    message: string;
    isOffline: boolean;
    code: string;
  } | null>(null);

  useEffect(() => {
    if (!isBackendMode) {
      setFetchError(null);
      setLoading(false);
      return;
    }

    if (cachedRecord?.source === "live") {
      setLiveData(cachedRecord.data);
      setFetchError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setFetchError(null);

    procurementApi
      .getComparison(id, apiBaseUrl)
      .then((res) => {
        if (cancelled) return;
        setLiveData(res);
        addLiveComparison(res);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ProcurementApiError) {
          setFetchError({
            message: err.message,
            isOffline: err.isNetworkError,
            code: err.code,
          });
        } else {
          setFetchError({
            message: "Impossibile recuperare il confronto dal backend locale.",
            isOffline: false,
            code: "UNKNOWN_ERROR",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isBackendMode, apiBaseUrl, cachedRecord, addLiveComparison]);

  // DEMO MODE
  if (mode === "demo") {
    if (cachedRecord) {
      return (
        <ComparisonDetailView comparison={cachedRecord.data} source={cachedRecord.source} />
      );
    }

    return (
      <Card>
        <CardContent className="space-y-4 p-8 text-center">
          <h1 className="text-lg font-semibold text-[var(--color-ink-primary)]">
            Confronto &ldquo;{id}&rdquo; non presente nel dataset dimostrativo
          </h1>
          <p className="text-xs text-[var(--color-ink-secondary)]">
            In Modalità Demo sono disponibili gli scenari preconfigurati (es. cmp_001, cmp_002,
            cmp_003).
          </p>
          <div className="flex justify-center gap-2">
            <Button variant="primary" size="sm" asChild>
              <Link href="/comparisons/cmp_001">Apri PO-2026-001 (cmp_001)</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/comparisons">Torna allo storico</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // LIVE LOCAL MODE — strict, NO silent fallback to demo
  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="space-y-4">
        <Link
          href="/comparisons"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Torna allo storico confronti
        </Link>

        {fetchError.isOffline ? (
          <BackendOfflinePanel
            title={`Impossibile caricare il confronto ${id} dal backend locale`}
            errorDetail={fetchError.message}
          />
        ) : (
          <Alert variant="danger" title={`Errore recupero confronto (${fetchError.code})`}>
            <p>{fetchError.message}</p>
            {demoFallbackCandidate ? (
              <div className="mt-3">
                <Button variant="outline" size="sm" onClick={() => setMode("demo")}>
                  <FlaskConical className="h-3.5 w-3.5 text-[var(--color-warning)]" aria-hidden="true" />
                  Apri invece la fixture demo {id}
                </Button>
              </div>
            ) : null}
          </Alert>
        )}
      </div>
    );
  }

  if (!liveData) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-[var(--color-ink-secondary)]">
          Nessun dato disponibile per il confronto {id}.
        </CardContent>
      </Card>
    );
  }

  return <ComparisonDetailView comparison={liveData} source={mode === "pilot" ? "live" : "live"} />;
}
