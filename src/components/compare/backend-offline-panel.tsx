"use client";

import React from "react";
import Link from "next/link";
import { FlaskConical, RefreshCw, ServerOff, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useApp } from "@/lib/state/app-context";

interface BackendOfflinePanelProps {
  title?: string;
  description?: string;
  errorDetail?: string | null;
  onRetry?: () => void;
}

/**
 * Explicit, transparent offline handler for LIVE LOCAL MODE.
 * Guarantees ZERO silent fallback to synthetic fixtures.
 */
export function BackendOfflinePanel({
  title = "Backend locale non raggiungibile",
  description,
  errorDetail,
  onRetry,
}: BackendOfflinePanelProps) {
  const { apiBaseUrl, backendHealth, refreshBackendHealth, setMode } = useApp();

  const handleRetry = () => {
    void refreshBackendHealth();
    if (onRetry) onRetry();
  };

  return (
    <Card
      data-testid="backend-offline-panel"
      className="border-[var(--color-danger-border)] bg-[var(--color-surface)]"
    >
      <CardContent className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] text-[var(--color-danger-fg)]">
            <ServerOff className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <h2 className="text-base font-semibold text-[var(--color-ink-primary)]">{title}</h2>
            <p className="text-sm leading-6 text-[var(--color-ink-secondary)]">
              {description ??
                `Impossibile comunicare con il backend locale API v1 all'indirizzo ${apiBaseUrl}. In Modalità Live Locale il sistema non esegue alcun fallback automatico su dati simulati.`}
            </p>

            {(errorDetail || backendHealth.errorMessage) ? (
              <div className="rounded-lg border border-[var(--color-border-default)] bg-[var(--color-canvas)] px-3 py-2 font-mono text-xs text-[var(--color-danger-fg)] break-words">
                {errorDetail ?? backendHealth.errorMessage}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Button variant="primary" size="sm" onClick={handleRetry}>
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Riprova connessione
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-testid="switch-to-demo-from-offline"
                onClick={() => setMode("demo")}
              >
                <FlaskConical className="h-3.5 w-3.5 text-[var(--color-warning)]" aria-hidden="true" />
                Passa alla Modalità Demo
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/settings">
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                  Verifica impostazioni API
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
