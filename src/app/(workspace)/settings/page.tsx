"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FlaskConical,
  Globe,
  Monitor,
  Moon,
  RefreshCw,
  RotateCcw,
  Server,
  ServerOff,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { useTheme, type ThemePreference } from "@/components/theme/theme-provider";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DEFAULT_API_BASE_URL, procurementApi, ProcurementApiError } from "@/lib/api/client";
import { formatDateTime } from "@/lib/presentation/formatters";
import { useApp } from "@/lib/state/app-context";

export default function SettingsPage() {
  const {
    mode,
    setMode,
    apiBaseUrl,
    setApiBaseUrl,
    backendHealth,
    refreshBackendHealth,
    resetLocalPreferences,
    liveComparisons,
  } = useApp();
  const { preference: themePreference, setPreference: setThemePreference } = useTheme();

  const [urlInput, setUrlInput] = useState(apiBaseUrl);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [examplesProbe, setExamplesProbe] = useState<{
    status: "idle" | "loading" | "ok" | "error";
    message: string;
  }>({ status: "idle", message: "" });

  const handleSaveApiUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = urlInput.trim().replace(/\/+$/, "") || DEFAULT_API_BASE_URL;
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        setSaveNotice("Indirizzo non valido: sono consentiti solo i protocolli http:// o https://.");
        return;
      }
      const isLoopback =
        parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost" || parsed.hostname === "[::1]";
      setApiBaseUrl(raw);
      setUrlInput(raw);
      setSaveNotice(
        isLoopback
          ? `Indirizzo backend locale aggiornato a ${raw}. Verifica connessione avviata.`
          : `Attenzione: ${raw} non è un indirizzo loopback locale. Per la demo senza autenticazione usare solo 127.0.0.1 o localhost.`
      );
      await refreshBackendHealth(raw);
    } catch {
      setSaveNotice("Formato URL non valido. Inserire un indirizzo come http://127.0.0.1:18311.");
    }
  };

  const handleProbeExamples = async () => {
    setExamplesProbe({ status: "loading", message: "Interrogazione GET /api/v1/examples..." });
    try {
      const res = await procurementApi.getExamples(apiBaseUrl);
      setExamplesProbe({
        status: "ok",
        message: `Endpoint attivo: rilevati ${res.examples.length} scenari (${res.examples.map((x) => x.id).join(", ")}).`,
      });
    } catch (err) {
      const msg =
        err instanceof ProcurementApiError
          ? `${err.code}: ${err.message}`
          : "Errore imprevisto durante GET /api/v1/examples.";
      setExamplesProbe({ status: "error", message: msg });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)]">
          Impostazioni locali
        </h1>
        <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
          Configura la modalità operativa, l&apos;indirizzo del backend API v1 e verifica lo stato
          della connessione locale.
        </p>
      </div>

      {saveNotice ? (
        <Alert variant="info" title="Configurazione aggiornata">
          {saveNotice}
        </Alert>
      ) : null}

      {/* Operational Mode Card */}
      <Card>
        <CardHeader>
          <CardTitle>Modalità operativa (Demo vs Live Locale vs Pilot)</CardTitle>
          <CardDescription>
            Il passaggio tra le modalità è sempre esplicito: non viene mai effettuato un fallback
            silenzioso dai dati reali alle fixture dimostrative.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div
            className={`rounded-xl border p-4 transition-colors ${
              mode === "demo"
                ? "border-[var(--color-brand)] bg-[var(--color-brand-soft)]/30"
                : "border-[var(--color-border-default)] bg-[var(--color-surface)]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink-primary)]">
                <FlaskConical className="h-4 w-4 text-[var(--color-warning)]" aria-hidden="true" />
                DEMO MODE
              </div>
              {mode === "demo" ? <Badge variant="brand">Attiva</Badge> : null}
            </div>
            <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
              Utilizza fixture locali dichiaratamente sintetiche (incluso lo scenario PO-2026-001)
              con etichetta persistente &ldquo;Dati dimostrativi&rdquo;.
            </p>
            <Button
              type="button"
              variant={mode === "demo" ? "subtle" : "outline"}
              size="sm"
              className="mt-4"
              data-testid="settings-mode-demo"
              onClick={() => setMode("demo")}
            >
              {mode === "demo" ? "Selezionata" : "Attiva DEMO MODE"}
            </Button>
          </div>

          <div
            className={`rounded-xl border p-4 transition-colors ${
              mode === "live"
                ? "border-[var(--color-brand)] bg-[var(--color-brand-soft)]/30"
                : "border-[var(--color-border-default)] bg-[var(--color-surface)]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink-primary)]">
                <Server className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                LIVE LOCAL MODE
              </div>
              {mode === "live" ? <Badge variant="brand">Attiva</Badge> : null}
            </div>
            <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
              Comunica esclusivamente con il backend locale API v1 configurato ({apiBaseUrl}) per
              caricamenti reali, esempi live ed esportazioni Excel.
            </p>
            <Button
              type="button"
              variant={mode === "live" ? "primary" : "outline"}
              size="sm"
              className="mt-4"
              data-testid="settings-mode-live"
              onClick={() => setMode("live")}
            >
              {mode === "live" ? "Selezionata" : "Attiva LIVE LOCAL MODE"}
            </Button>
          </div>

          <div
            className={`rounded-xl border p-4 transition-colors ${
              mode === "pilot"
                ? "border-[var(--color-success)] bg-[var(--color-success-bg)]/35"
                : "border-[var(--color-border-default)] bg-[var(--color-surface)]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink-primary)]">
                <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
                PILOT MODE (RC 0.3.1)
              </div>
              {mode === "pilot" ? <Badge variant="success">Attiva</Badge> : null}
            </div>
            <p className="mt-2 text-xs leading-5 text-[var(--color-ink-secondary)]">
              Accesso autenticato, storico reale SQLite cifrato (AES-256-GCM), conferma umana
              obbligatoria, retention, backup cifrati e audit trail.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant={mode === "pilot" ? "primary" : "outline"}
                size="sm"
                data-testid="settings-mode-pilot"
                onClick={() => setMode("pilot")}
              >
                {mode === "pilot" ? "Selezionata" : "Attiva PILOT MODE"}
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/pilot">Apri Console</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Backend URL & Diagnostics */}
      <Card>
        <CardHeader>
          <CardTitle>Connessione Backend API v1</CardTitle>
          <CardDescription>
            Valore predefinito da <code className="font-mono">NEXT_PUBLIC_API_BASE_URL</code>:{" "}
            <code className="font-mono">{DEFAULT_API_BASE_URL}</code>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={handleSaveApiUrl} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <label
                htmlFor="api-base-url"
                className="text-xs font-semibold text-[var(--color-ink-primary)]"
              >
                URL base backend locale
              </label>
              <Input
                id="api-base-url"
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="http://127.0.0.1:18311"
                className="font-mono text-xs"
              />
            </div>
            <Button type="submit" variant="primary" size="md">
              Salva e verifica
            </Button>
          </form>

          {/* Live Health Box */}
          <div className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-canvas)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {backendHealth.state === "online" ? (
                  <CheckCircle2 className="h-5 w-5 text-[var(--color-success)]" aria-hidden="true" />
                ) : (
                  <ServerOff className="h-5 w-5 text-[var(--color-danger)]" aria-hidden="true" />
                )}
                <div>
                  <p className="text-sm font-semibold text-[var(--color-ink-primary)]">
                    GET /api/v1/health —{" "}
                    {backendHealth.state === "online"
                      ? "Connesso"
                      : backendHealth.state === "checking"
                        ? "Verifica in corso..."
                        : "Non raggiungibile"}
                  </p>
                  <p className="text-xs text-[var(--color-ink-secondary)]">
                    Endpoint: <code className="font-mono">{backendHealth.url}/api/v1/health</code>
                    {backendHealth.checkedAt
                      ? ` · Ultimo controllo: ${formatDateTime(backendHealth.checkedAt)}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void refreshBackendHealth()}
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Testa /health
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleProbeExamples()}
                >
                  Testa /examples
                </Button>
              </div>
            </div>

            {backendHealth.state === "online" ? (
              <div className="mt-3 grid gap-2 border-t border-[var(--color-border-subtle)] pt-3 text-xs sm:grid-cols-3 tabular-nums">
                <div>
                  <span className="text-[var(--color-ink-secondary)]">Versione: </span>
                  <strong className="font-mono">{backendHealth.version}</strong>
                </div>
                <div>
                  <span className="text-[var(--color-ink-secondary)]">Modalità server: </span>
                  <strong className="font-mono">{backendHealth.mode}</strong>
                </div>
                <div>
                  <span className="text-[var(--color-ink-secondary)]">Latenza: </span>
                  <strong className="font-mono">{backendHealth.latencyMs} ms</strong>
                </div>
              </div>
            ) : backendHealth.errorMessage ? (
              <p className="mt-3 border-t border-[var(--color-border-subtle)] pt-3 font-mono text-xs text-[var(--color-danger-fg)]">
                {backendHealth.errorMessage}
              </p>
            ) : null}

            {examplesProbe.status !== "idle" ? (
              <p
                className={`mt-2 font-mono text-xs ${
                  examplesProbe.status === "ok"
                    ? "text-[var(--color-success-fg)]"
                    : examplesProbe.status === "error"
                      ? "text-[var(--color-danger-fg)]"
                      : "text-[var(--color-ink-secondary)]"
                }`}
              >
                {examplesProbe.message}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* Theme, Localization & Local Reset */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
              Aspetto interfaccia
            </CardTitle>
            <CardDescription>
              Scegli il tema visivo o segui la preferenza del sistema operativo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {(
              [
                { id: "light" as ThemePreference, label: "Tema chiaro", icon: Sun },
                { id: "dark" as ThemePreference, label: "Tema scuro", icon: Moon },
                { id: "system" as ThemePreference, label: "Automatico (sistema)", icon: Monitor },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = themePreference === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setThemePreference(opt.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    active
                      ? "border-[var(--color-brand)] bg-[var(--color-brand-soft)]/45 text-[var(--color-ink-primary)] font-semibold"
                      : "border-[var(--color-border-subtle)] text-[var(--color-ink-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink-primary)]"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {opt.label}
                  </span>
                  {active ? <Badge variant="brand">Attivo</Badge> : null}
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
              Lingua interfaccia
            </CardTitle>
            <CardDescription>
              Italiano come lingua principale con architettura dizionario pronta per estensione EN.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-[var(--color-ink-secondary)]">
            <div className="flex items-center justify-between rounded-lg border border-[var(--color-border-default)] bg-[var(--color-canvas)] px-3.5 py-2.5">
              <span className="font-semibold text-[var(--color-ink-primary)]">Italiano (it-IT)</span>
              <Badge variant="success">Attiva</Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--color-border-subtle)] px-3.5 py-2.5">
              <span>English (en-US)</span>
              <Badge variant="neutral">Struttura predisposta</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stato locale del browser</CardTitle>
            <CardDescription>
              Preferenze di modalità, indirizzo API e cache locale dei confronti live ({liveComparisons.length}{" "}
              salvati).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-[var(--color-ink-secondary)]">
            <p className="leading-5">
              Nessun dato viene sincronizzato con server esterni. In modalità Pilot/Live RC 0.3.1 lo
              storico reale risiede nel database SQLite cifrato del backend (AES-256-GCM) con
              autenticazione locale, ruoli admin/operator e audit trail.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                resetLocalPreferences();
                setUrlInput(DEFAULT_API_BASE_URL);
                setSaveNotice("Preferenze locali ripristinate ai valori predefiniti.");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Ripristina impostazioni locali
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
