"use client";

import React, { useState } from "react";
import { FlaskConical, Lock, ShieldCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProcurementApiError } from "@/lib/api/client";
import { useApp } from "@/lib/state/app-context";

export function PilotAuthGate() {
  const { authInitialized, setupAdminLocal, loginLocal, setMode, apiBaseUrl } = useApp();
  const [username, setUsername] = useState(authInitialized ? "" : "admin");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSetup = !authInitialized;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError("Inserire username e password.");
      return;
    }
    if (isSetup && password !== confirmPassword) {
      setError("Le password inserite non coincidono.");
      return;
    }
    setSubmitting(true);
    try {
      if (isSetup) {
        await setupAdminLocal(username.trim(), password);
      } else {
        await loginLocal(username.trim(), password);
      }
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err instanceof ProcurementApiError
          ? err.message
          : "Impossibile completare l'autenticazione locale."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-10" data-testid="pilot-auth-gate">
      <Card>
        <CardHeader className="space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-brand-border)] bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
            {isSetup ? (
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Lock className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <CardTitle>
            {isSetup
              ? "Configurazione iniziale amministratore locale"
              : "Accesso operatore locale (Pilot RC 0.3.1)"}
          </CardTitle>
          <CardDescription>
            {isSetup
              ? "Prima esecuzione del backend locale protetto. Crea l'account amministratore per proteggere lo storico cifrato e le impostazioni."
              : `Inserisci le credenziali locali per accedere a ${apiBaseUrl}. I dati restano confinati sul loopback locale.`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error ? (
            <Alert variant="danger" title="Autenticazione non riuscita">
              {error}
            </Alert>
          ) : null}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
            <div className="space-y-1">
              <label htmlFor="pilot-username" className="text-xs font-semibold text-[var(--color-ink-primary)]">
                Username
              </label>
              <Input
                id="pilot-username"
                data-testid="auth-username-input"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="pilot-password" className="text-xs font-semibold text-[var(--color-ink-primary)]">
                Password {isSetup ? "(min. 10 caratteri, 2 categorie)" : ""}
              </label>
              <Input
                id="pilot-password"
                data-testid="auth-password-input"
                type="password"
                autoComplete={isSetup ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
              />
            </div>

            {isSetup ? (
              <div className="space-y-1">
                <label
                  htmlFor="pilot-password-confirm"
                  className="text-xs font-semibold text-[var(--color-ink-primary)]"
                >
                  Conferma password
                </label>
                <Input
                  id="pilot-password-confirm"
                  data-testid="auth-password-confirm-input"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••"
                />
              </div>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full"
              disabled={submitting}
              data-testid="auth-submit-btn"
            >
              {submitting
                ? "Verifica in corso..."
                : isSetup
                  ? "Crea account amministratore"
                  : "Accedi alla sessione locale"}
            </Button>
          </form>

          <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-3 text-[11px] text-[var(--color-ink-secondary)]">
            <p>
              Sicurezza locale: hash <strong>Scrypt</strong> (RFC 7914), sessione{" "}
              <strong>HttpOnly / SameSite=Strict</strong>, token <strong>CSRF</strong> in memoria e
              cifratura a riposo <strong>AES-256-GCM</strong>.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => setMode("demo")}
            >
              <FlaskConical className="h-3.5 w-3.5 text-[var(--color-warning)]" aria-hidden="true" />
              Esplora invece la Modalità Demo (dati sintetici)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
