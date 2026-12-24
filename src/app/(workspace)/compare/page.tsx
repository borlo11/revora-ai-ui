"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  FileDiff,
  FlaskConical,
  Loader2,
  Server,
  Sparkles,
} from "lucide-react";
import { BackendOfflinePanel } from "@/components/compare/backend-offline-panel";
import { DocumentDropzone } from "@/components/compare/document-dropzone";
import { DemoDataNotice } from "@/components/status/demo-data-notice";
import { StatusBadge } from "@/components/status/status-badge";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { procurementApi, ProcurementApiError } from "@/lib/api/client";
import { DEMO_EXAMPLE_MAP, DEMO_EXAMPLES } from "@/lib/fixtures/demo-catalog";
import { useApp } from "@/lib/state/app-context";
import type { ExampleScenarioSummary } from "@/lib/types/api";
import type { AllowedUploadMeta } from "@/lib/types/domain";

export default function ComparePage() {
  const router = useRouter();
  const {
    mode,
    isBackendMode,
    setMode,
    apiBaseUrl,
    backendHealth,
    refreshBackendHealth,
    addLiveComparison,
  } = useApp();

  const [purchaseOrder, setPurchaseOrder] = useState<AllowedUploadMeta | null>(null);
  const [confirmation, setConfirmation] = useState<AllowedUploadMeta | null>(null);
  const [poError, setPoError] = useState<string | null>(null);
  const [confError, setConfError] = useState<string | null>(null);

  const [liveExamples, setLiveExamples] = useState<ExampleScenarioSummary[] | null>(null);
  const [liveExamplesError, setLiveExamplesError] = useState<string | null>(null);

  const [isComparing, setIsComparing] = useState(false);
  const [loadingExampleId, setLoadingExampleId] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const [submitError, setSubmitError] = useState<{
    title: string;
    message: string;
    isOffline: boolean;
    details?: string[];
  } | null>(null);

  // Fetch live examples list from real backend when in LIVE or PILOT mode
  useEffect(() => {
    if (!isBackendMode) {
      setLiveExamples(null);
      setLiveExamplesError(null);
      return;
    }

    let cancelled = false;
    setLiveExamplesError(null);
    procurementApi
      .getExamples(apiBaseUrl)
      .then((res) => {
        if (!cancelled) {
          setLiveExamples(res.examples);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLiveExamples(null);
          setLiveExamplesError(
            err instanceof ProcurementApiError
              ? err.message
              : "Impossibile recuperare gli esempi dal backend locale."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isBackendMode, apiBaseUrl, backendHealth.state]);

  const canSubmitFiles = Boolean(purchaseOrder && confirmation) && !isComparing && !loadingExampleId;

  const handleCompareDocuments = async () => {
    if (submittingRef.current) return;
    setSubmitError(null);
    let hasFieldError = false;
    if (!purchaseOrder) {
      setPoError("Carica il file dell'ordine di acquisto prima di avviare il confronto.");
      hasFieldError = true;
    }
    if (!confirmation) {
      setConfError("Carica il file della conferma del fornitore prima di avviare il confronto.");
      hasFieldError = true;
    }
    if (hasFieldError || !purchaseOrder || !confirmation) return;

    // STRICT NON-SIMULATION RULE: Never return fake demo results for uploaded real files.
    if (mode === "demo") {
      setSubmitError({
        title: "Elaborazione di file reali non disponibile in Modalità Demo",
        message:
          "Per confrontare documenti reali caricati dal computer è necessario attivare la Modalità Live Locale con il backend attivo sulla porta 18311. Procurement AI non simula risultati fittizi su file caricati dall'utente.",
        isOffline: backendHealth.state !== "online",
      });
      return;
    }

    submittingRef.current = true;
    setIsComparing(true);
    try {
      const response = await procurementApi.compareDocuments(
        purchaseOrder.file,
        confirmation.file,
        apiBaseUrl
      );
      addLiveComparison(response);
      router.push(`/comparisons/${encodeURIComponent(response.comparison_id)}`);
    } catch (err) {
      if (err instanceof ProcurementApiError) {
        setSubmitError({
          title: err.isNetworkError
            ? "Backend locale non raggiungibile"
            : `Errore durante il confronto (${err.code})`,
          message: err.message,
          isOffline: err.isNetworkError,
          details: err.details,
        });
        if (err.isNetworkError) {
          void refreshBackendHealth();
        }
      } else {
        setSubmitError({
          title: "Errore imprevisto",
          message: "Si è verificato un errore durante l'invio dei documenti al backend locale.",
          isOffline: false,
        });
      }
    } finally {
      submittingRef.current = false;
      setIsComparing(false);
    }
  };

  const handleRunExample = async (exampleId: string) => {
    if (submittingRef.current) return;
    setSubmitError(null);

    if (mode === "demo") {
      const fixture = DEMO_EXAMPLE_MAP[exampleId];
      if (fixture) {
        router.push(`/comparisons/${fixture.comparison_id}`);
      }
      return;
    }

    // LIVE LOCAL MODE -> Call POST /api/v1/examples/{example_id}/compare with ZERO silent fallback
    submittingRef.current = true;
    setLoadingExampleId(exampleId);
    try {
      const response = await procurementApi.runExampleComparison(exampleId, apiBaseUrl);
      addLiveComparison(response);
      router.push(`/comparisons/${encodeURIComponent(response.comparison_id)}`);
    } catch (err) {
      if (err instanceof ProcurementApiError) {
        setSubmitError({
          title: err.isNetworkError
            ? "Impossibile eseguire l'esempio sul backend locale"
            : `Errore API esempio (${err.code})`,
          message: err.message,
          isOffline: err.isNetworkError,
          details: err.details,
        });
        if (err.isNetworkError) {
          void refreshBackendHealth();
        }
      } else {
        setSubmitError({
          title: "Errore esecuzione esempio",
          message: "Impossibile avviare lo scenario di esempio sul backend locale.",
          isOffline: false,
        });
      }
    } finally {
      submittingRef.current = false;
      setLoadingExampleId(null);
    }
  };

  const liveExampleList: ExampleScenarioSummary[] = liveExamples ?? [
    { id: "standard", name: "Conferma con anomalie" },
    { id: "clean", name: "Conferma conforme" },
    { id: "complex", name: "Conferma da verificare" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)]">
            Nuovo confronto
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
            Carica l&apos;ordine di acquisto e la conferma del fornitore oppure avvia uno degli
            scenari di esempio.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={mode === "pilot" ? "success" : mode === "live" ? "brand" : "warning"}>
            {mode === "pilot" ? (
              <>
                <Server className="h-3 w-3" aria-hidden="true" />
                Pilot ({apiBaseUrl})
              </>
            ) : mode === "live" ? (
              <>
                <Server className="h-3 w-3" aria-hidden="true" />
                Live Locale ({apiBaseUrl})
              </>
            ) : (
              <>
                <FlaskConical className="h-3 w-3" aria-hidden="true" />
                Modalità Demo
              </>
            )}
          </Badge>
        </div>
      </div>

      {/* Mode Banner */}
      {mode === "demo" ? (
        <DemoDataNotice detail="In Modalità Demo puoi testare i 3 scenari di esempio dichiaratamente sintetici. Per analizzare documenti reali caricati dal computer, passa a Live Locale o Pilot con il backend attivo sulla porta 18311." />
      ) : backendHealth.state === "offline" ? (
        <BackendOfflinePanel
          title="Backend locale non rilevato per il caricamento live"
          description={`Sei in modalità ${mode === "pilot" ? "Pilot" : "Live Locale"}, ma ${apiBaseUrl} non risponde. Puoi comunque preparare i file, avviare il backend locale e riprovare, oppure passare esplicitamente alla Modalità Demo.`}
        />
      ) : mode === "pilot" ? (
        <Alert variant="info" title="Modalità Pilot — Supervisione umana obbligatoria">
          Carica esclusivamente documenti autorizzati. I file vengono elaborati localmente con
          salvataggio cifrato (AES-256-GCM). Nessuna approvazione o modifica automatica viene
          inviata a ERP o sistemi aziendali.
        </Alert>
      ) : null}

      {/* Dual Upload Card */}
      <Card>
        <CardHeader>
          <CardTitle>Caricamento documenti da confrontare</CardTitle>
          <CardDescription>
            Affianca i due documenti nello stato ricevuto. I file vengono validati localmente prima
            dell&apos;invio a <code className="font-mono text-[11px]">POST /api/v1/compare</code>{" "}
            (max 5 MiB per file, 2.000 righe per documento).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <DocumentDropzone
              roleLabel="Ordine di acquisto"
              subtitle="Documento inviato al fornitore (campo multipart purchase_order)."
              testId="po-upload"
              fileMeta={purchaseOrder}
              error={poError}
              disabled={isComparing}
              onFileAccepted={(meta) => {
                setPurchaseOrder(meta);
                setPoError(null);
                setSubmitError(null);
              }}
              onFileCleared={() => {
                setPurchaseOrder(null);
                setPoError(null);
              }}
              onValidationError={(msg) => setPoError(msg)}
            />

            <DocumentDropzone
              roleLabel="Conferma del fornitore"
              subtitle="Documento di conferma ricevuto dal fornitore (campo multipart confirmation)."
              testId="conf-upload"
              fileMeta={confirmation}
              error={confError}
              disabled={isComparing}
              onFileAccepted={(meta) => {
                setConfirmation(meta);
                setConfError(null);
                setSubmitError(null);
              }}
              onFileCleared={() => {
                setConfirmation(null);
                setConfError(null);
              }}
              onValidationError={(msg) => setConfError(msg)}
            />
          </div>

          {/* Submit error / transparent non-simulation notice */}
          {submitError ? (
            submitError.isOffline && isBackendMode ? (
              <BackendOfflinePanel
                title={submitError.title}
                errorDetail={submitError.message}
              />
            ) : (
              <Alert variant={mode === "demo" ? "warning" : "danger"} title={submitError.title}>
                <p>{submitError.message}</p>
                {submitError.details && submitError.details.length > 0 ? (
                  <ul className="mt-2 list-disc pl-4 space-y-0.5">
                    {submitError.details.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                ) : null}
                {mode === "demo" ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setMode("live");
                        setSubmitError(null);
                        void refreshBackendHealth();
                      }}
                    >
                      <Server className="h-3.5 w-3.5" aria-hidden="true" />
                      Passa a Live Locale
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSubmitError(null)}
                    >
                      Chiudi avviso
                    </Button>
                  </div>
                ) : null}
              </Alert>
            )
          ) : null}

          <div className="flex flex-col items-start justify-between gap-3 border-t border-[var(--color-border-subtle)] pt-5 sm:flex-row sm:items-center">
            <p className="text-xs text-[var(--color-ink-secondary)]">
              {purchaseOrder && confirmation
                ? "Entrambi i documenti sono pronti per il confronto."
                : "Seleziona sia l'ordine di acquisto che la conferma del fornitore."}
            </p>
            <Button
              type="button"
              variant="primary"
              size="lg"
              data-testid="compare-submit-btn"
              disabled={!canSubmitFiles}
              onClick={() => void handleCompareDocuments()}
            >
              {isComparing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Confronto in corso...
                </>
              ) : (
                <>
                  <FileDiff className="h-4 w-4" aria-hidden="true" />
                  Confronta documenti
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* "Utilizza un esempio" Section */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                Utilizza un esempio
              </CardTitle>
              <CardDescription>
                {mode === "demo"
                  ? "Apre immediatamente uno dei 3 scenari sintetici precaricati in Modalità Demo."
                  : "Invia lo scenario selezionato all'endpoint live POST /api/v1/examples/{id}/compare."}
              </CardDescription>
            </div>
            {mode === "demo" ? (
              <Badge variant="warning">Scenari sintetici locali</Badge>
            ) : (
              <Badge variant="brand">Esecuzione su backend API v1</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isBackendMode && liveExamplesError ? (
            <Alert variant="warning" title="Elenco esempi live non disponibile">
              {liveExamplesError}
            </Alert>
          ) : null}

          <div className="grid gap-4 lg:grid-cols-3">
            {mode === "demo"
              ? DEMO_EXAMPLES.map((example) => {
                  const sample = DEMO_EXAMPLE_MAP[example.id]!;
                  const isBusy = loadingExampleId === example.id;
                  return (
                    <div
                      key={example.id}
                      className="flex flex-col justify-between rounded-xl border border-[var(--color-border-default)] bg-[var(--color-canvas)]/55 p-4 transition-colors hover:border-[var(--color-border-strong)]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-[11px] text-[var(--color-ink-secondary)]">
                              {sample.purchase_order_number} / {sample.confirmation_number}
                            </p>
                            <h3 className="mt-0.5 text-sm font-semibold text-[var(--color-ink-primary)]">
                              {example.name}
                            </h3>
                          </div>
                          <StatusBadge status={sample.status} scope="document" />
                        </div>
                        <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
                          {example.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[var(--color-border-subtle)] flex items-center justify-between">
                        <span className="text-[11px] tabular-nums text-[var(--color-ink-secondary)]">
                          {sample.summary.total_lines} righe (fixture demo)
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={Boolean(loadingExampleId) || isComparing}
                          data-testid={`example-btn-${example.id}`}
                          onClick={() => void handleRunExample(example.id)}
                        >
                          {isBusy ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              Avvio...
                            </>
                          ) : (
                            <>
                              Carica scenario
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })
              : liveExampleList.map((example) => {
                  const isBusy = loadingExampleId === example.id;
                  const liveHints: Record<string, string> = {
                    standard:
                      "Esegue il confronto reale tra purchase_order.csv e confirmation.pdf lato backend (PO-2026-001).",
                    clean:
                      "Esegue il confronto reale tra purchase_order.xlsx e confirmation.pdf conforme lato backend.",
                    complex:
                      "Esegue il confronto reale su 2 pagine PDF con SKU duplicato e data mancante lato backend.",
                  };
                  return (
                    <div
                      key={example.id}
                      className="flex flex-col justify-between rounded-xl border border-[var(--color-border-default)] bg-[var(--color-canvas)]/55 p-4 transition-colors hover:border-[var(--color-border-strong)]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-[11px] text-[var(--color-ink-secondary)]">
                              ID esempio: {example.id}
                            </p>
                            <h3 className="mt-0.5 text-sm font-semibold text-[var(--color-ink-primary)]">
                              {example.name}
                            </h3>
                          </div>
                          <Badge variant="brand">Live</Badge>
                        </div>
                        <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
                          {liveHints[example.id] ??
                            "Esegue POST /api/v1/examples/" + example.id + "/compare sul backend locale."}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[var(--color-border-subtle)] flex items-center justify-between">
                        <span className="text-[11px] font-mono text-[var(--color-ink-secondary)]">
                          API v1
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={Boolean(loadingExampleId) || isComparing}
                          data-testid={`example-btn-${example.id}`}
                          onClick={() => void handleRunExample(example.id)}
                        >
                          {isBusy ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              Elaborazione...
                            </>
                          ) : (
                            <>
                              Esegui sul backend
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
