"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Database,
  Download,
  KeyRound,
  LogOut,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
} from "lucide-react";
import { BackendOfflinePanel } from "@/components/compare/backend-offline-panel";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { procurementApi, ProcurementApiError } from "@/lib/api/client";
import { formatBytes, formatDateTime } from "@/lib/presentation/formatters";
import { useApp } from "@/lib/state/app-context";
import type { AuditEventItem, PilotSettingsResponse } from "@/lib/types/api";

export default function PilotConsolePage() {
  const {
    mode,
    setMode,
    isBackendMode,
    backendHealth,
    authUser,
    authState,
    apiBaseUrl,
    logoutLocal,
    clearLiveCache,
    bumpDataRevision,
  } = useApp();

  const [settings, setSettings] = useState<PilotSettingsResponse | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [dateNote, setDateNote] = useState("");
  const [retentionDays, setRetentionDays] = useState("90");
  const [auditEvents, setAuditEvents] = useState<AuditEventItem[]>([]);
  const [auditFilter, setAuditFilter] = useState("ALL");
  const [users, setUsers] = useState<{ username: string; role: string; created_at: string }[]>([]);

  const [backupPassphrase, setBackupPassphrase] = useState("");
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restorePassphrase, setRestorePassphrase] = useState("");
  const [restoreConfirm, setRestoreConfirm] = useState(false);

  const [purgePhrase, setPurgePhrase] = useState("");
  const [newOpUser, setNewOpUser] = useState("");
  const [newOpPass, setNewOpPass] = useState("");
  const [curPass, setCurPass] = useState("");
  const [newPass, setNewPass] = useState("");

  const [notice, setNotice] = useState<{ variant: "success" | "danger" | "info"; text: string } | null>(null);

  const isAdmin = authUser?.role === "admin";

  const loadConsole = useCallback(async () => {
    if (!isBackendMode || backendHealth.state !== "online" || authState === "unauthenticated") {
      return;
    }
    try {
      const s = await procurementApi.getPilotSettings(apiBaseUrl);
      setSettings(s);
      setCompanyName(s.company_name);
      setDateNote(s.date_convention_note);
      setRetentionDays(String(s.retention_days));
    } catch {
      setSettings(null);
    }
    if (authUser?.role === "admin") {
      try {
        const [a, u] = await Promise.all([
          procurementApi.getAuditEvents(100, auditFilter, apiBaseUrl),
          procurementApi.listUsers(apiBaseUrl),
        ]);
        setAuditEvents(a.events);
        setUsers(u.users);
      } catch {
        // ignore unauthorized or legacy backend
      }
    }
  }, [isBackendMode, backendHealth.state, authState, authUser?.role, apiBaseUrl, auditFilter]);

  useEffect(() => {
    void loadConsole();
  }, [loadConsole]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      const updated = await procurementApi.updatePilotSettings(
        {
          company_name: companyName,
          date_convention_note: dateNote,
          retention_days: Math.max(1, Math.min(3650, Number.parseInt(retentionDays, 10) || 90)),
        },
        apiBaseUrl
      );
      setSettings(updated);
      setNotice({ variant: "success", text: "Configurazione aziendale e retention salvate nel database cifrato." });
      void loadConsole();
    } catch (err) {
      setNotice({
        variant: "danger",
        text: err instanceof ProcurementApiError ? err.message : "Errore salvataggio configurazione.",
      });
    }
  };

  const handlePurgeExpired = async () => {
    setNotice(null);
    try {
      const res = await procurementApi.purgeComparisons(false, null, apiBaseUrl);
      bumpDataRevision();
      setNotice({
        variant: "success",
        text: `Pulizia retention completata: ${res.deleted_count} record scaduti rimossi e database compattato (VACUUM).`,
      });
      void loadConsole();
    } catch (err) {
      setNotice({
        variant: "danger",
        text: err instanceof ProcurementApiError ? err.message : "Errore pulizia retention.",
      });
    }
  };

  const handlePurgeAll = async () => {
    setNotice(null);
    try {
      const res = await procurementApi.purgeComparisons(true, purgePhrase, apiBaseUrl);
      clearLiveCache();
      setPurgePhrase("");
      setNotice({
        variant: "success",
        text: `Cancellazione completa eseguita: ${res.deleted_count} confronti eliminati definitivamente (VACUUM).`,
      });
      void loadConsole();
    } catch (err) {
      setNotice({
        variant: "danger",
        text: err instanceof ProcurementApiError ? err.message : "Errore cancellazione completa.",
      });
    }
  };

  const handleCreateBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      const { blob, filename, sha256 } = await procurementApi.createBackup(backupPassphrase, apiBaseUrl);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBackupPassphrase("");
      setNotice({
        variant: "success",
        text: `Backup cifrato (Scrypt + AES-256-GCM) scaricato: ${filename} · SHA-256: ${sha256.slice(0, 16)}...`,
      });
      void loadConsole();
    } catch (err) {
      setNotice({
        variant: "danger",
        text: err instanceof ProcurementApiError ? err.message : "Creazione backup fallita.",
      });
    }
  };

  const handleRestoreBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restoreFile) return;
    setNotice(null);
    try {
      const res = await procurementApi.restoreBackup(
        restoreFile,
        restorePassphrase,
        restoreConfirm,
        apiBaseUrl
      );
      setRestoreFile(null);
      setRestorePassphrase("");
      setRestoreConfirm(false);
      clearLiveCache();
      setNotice({
        variant: "success",
        text: `Ripristino verificato (${res.integrity}): ${res.restored_comparisons} confronti recuperati. Creata copia di sicurezza .pre-restore.bak.`,
      });
      void loadConsole();
    } catch (err) {
      setNotice({
        variant: "danger",
        text: err instanceof ProcurementApiError ? err.message : "Ripristino backup fallito.",
      });
    }
  };

  const handleCreateOperator = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      const created = await procurementApi.createOperator(newOpUser, newOpPass, apiBaseUrl);
      setNewOpUser("");
      setNewOpPass("");
      setNotice({ variant: "success", text: `Account operatore creato: ${created.username}.` });
      void loadConsole();
    } catch (err) {
      setNotice({
        variant: "danger",
        text: err instanceof ProcurementApiError ? err.message : "Creazione operatore fallita.",
      });
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      await procurementApi.authChangePassword(curPass, newPass, apiBaseUrl);
      setCurPass("");
      setNewPass("");
      setNotice({ variant: "info", text: "Password aggiornata. Effettua nuovamente l'accesso." });
      await logoutLocal();
    } catch (err) {
      setNotice({
        variant: "danger",
        text: err instanceof ProcurementApiError ? err.message : "Cambio password fallito.",
      });
    }
  };

  if (mode === "demo") {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)]">
            Console Pilot (RC 0.3.1)
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
            Governo locale, sicurezza crittografica, retention e audit trail per l&apos;installazione
            pilota supervisionata.
          </p>
        </div>

        <Alert variant="warning" title="Attiva la Modalità Pilot per accedere ai controlli">
          <p>
            Sei attualmente in <strong>Modalità Demo</strong> (dati sintetici). Per configurare
            azienda, cifratura a riposo, retention, backup cifrati e audit trail, attiva la Modalità
            Pilot con il backend locale RC 0.3.1 in esecuzione.
          </p>
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="mt-3"
            onClick={() => setMode("pilot")}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Passa a Modalità Pilot
          </Button>
        </Alert>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                Sicurezza e cifratura locale
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs leading-5 text-[var(--color-ink-secondary)]">
              Autenticazione locale con hash Scrypt (RFC 7914), cookie HttpOnly SameSite=Strict,
              protezione CSRF e database SQLite cifrato a riposo con AES-256-GCM su loopback locale.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                Retention e backup cifrati
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs leading-5 text-[var(--color-ink-secondary)]">
              Politica di conservazione configurabile (1–3.650 giorni), pulizia con compattazione
              VACUUM e archivi portabili <code className="font-mono">.revora-backup</code> con
              verifica di integrità e copia di sicurezza pre-ripristino.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
                Supervisione umana e audit trail
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs leading-5 text-[var(--color-ink-secondary)]">
              Separazione ruoli admin/operator, tracciamento eventi privo di contenuti documentali
              sensibili e conferma umana obbligatoria: nessuna scrittura automatica su ERP esterni.
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-ink-primary)]">
            Console Pilot (RC 0.3.1)
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
            Governo locale per pilota aziendale supervisionato su singola postazione (loopback).
          </p>
        </div>
        {authUser ? (
          <Button type="button" variant="outline" size="sm" onClick={() => void logoutLocal()} data-testid="pilot-logout-btn">
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Disconnetti ({authUser.username})
          </Button>
        ) : null}
      </div>

      {backendHealth.state === "offline" ? (
        <BackendOfflinePanel title="Backend Pilot RC 0.3.1 offline" />
      ) : null}

      {notice ? (
        <Alert variant={notice.variant} title={notice.variant === "danger" ? "Operazione non riuscita" : "Stato operazione"}>
          {notice.text}
        </Alert>
      ) : null}

      <Alert variant="info" title="Ambito e limitazioni esplicite del pilota">
        Questo sistema non invia approvazioni automatiche agli ERP, non include OCR per scansioni,
        email o pagamenti, non è multi-tenant e non certifica conformità GDPR. La verifica umana
        finale resta obbligatoria per ogni conferma d&apos;ordine.
      </Alert>

      {/* Security Status Cards */}
      {settings ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="pilot-security-status">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[var(--color-ink-secondary)]">Cifratura a riposo</p>
              <p className="mt-1 font-mono text-sm font-semibold text-[var(--color-success-fg)]">
                {settings.encryption_enabled ? settings.encryption_scheme : "Disabilitata (test)"}
              </p>
              <p className="mt-1 text-[11px] font-mono text-[var(--color-ink-secondary)]">
                Chiave: {settings.key_storage}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[var(--color-ink-secondary)]">Autenticazione locale</p>
              <p className="mt-1 text-sm font-semibold text-[var(--color-ink-primary)]">
                {settings.auth_required ? "Obbligatoria (Scrypt + CSRF)" : "Disabilitata (test)"}
              </p>
              <p className="mt-1 text-[11px] text-[var(--color-ink-secondary)]">
                Ruolo attivo: <strong>{authUser?.role ?? "legacy"}</strong>
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[var(--color-ink-secondary)]">Database SQLite</p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--color-ink-primary)]">
                {settings.db_row_count} record · {formatBytes(settings.db_size_bytes)}
              </p>
              <p className="mt-1 text-[11px] text-[var(--color-ink-secondary)] tabular-nums">
                Scaduti (&gt;{settings.retention_days} gg): {settings.expired_count}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[var(--color-ink-secondary)]">Alias SKU autorizzati</p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--color-ink-primary)]">
                {settings.authorized_sku_suppliers_count} fornitori
              </p>
              <p className="mt-1 text-[11px] text-[var(--color-ink-secondary)]">
                Configurazione locale JSON
              </p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* Company config + Retention */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Configurazione aziendale e retention</CardTitle>
            <CardDescription>
              Impostazioni locali salvate cifrate nel database SQLite del cliente.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={(e) => void handleSaveSettings(e)} className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="pilot-company" className="text-xs font-semibold">
                  Ragione sociale installazione locale
                </label>
                <Input
                  id="pilot-company"
                  data-testid="pilot-company-input"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  disabled={!isAdmin}
                  placeholder="Es. Azienda Pilota S.r.l."
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="pilot-date-note" className="text-xs font-semibold">
                  Nota convenzione date / profilo operativo
                </label>
                <Input
                  id="pilot-date-note"
                  value={dateNote}
                  onChange={(e) => setDateNote(e.target.value)}
                  disabled={!isAdmin}
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="pilot-retention" className="text-xs font-semibold">
                  Retention automatica (giorni, 1–3650)
                </label>
                <Input
                  id="pilot-retention"
                  type="number"
                  min={1}
                  max={3650}
                  value={retentionDays}
                  onChange={(e) => setRetentionDays(e.target.value)}
                  disabled={!isAdmin}
                  className="font-mono"
                />
              </div>
              {isAdmin ? (
                <Button type="submit" variant="primary" size="sm" data-testid="pilot-save-settings-btn">
                  Salva configurazione
                </Button>
              ) : (
                <p className="text-xs text-[var(--color-ink-secondary)]">
                  Sola lettura per il ruolo operator.
                </p>
              )}
            </form>

            {isAdmin ? (
              <div className="space-y-3 border-t border-[var(--color-border-subtle)] pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--color-ink-primary)]">
                    Pulizia record scaduti
                  </span>
                  <Button type="button" variant="outline" size="sm" onClick={() => void handlePurgeExpired()}>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Elimina scaduti
                  </Button>
                </div>

                <div className="space-y-2 rounded-lg border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)]/30 p-3">
                  <p className="text-xs font-semibold text-[var(--color-danger-fg)]">
                    Cancellazione completa storico (irreversibile)
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      value={purgePhrase}
                      onChange={(e) => setPurgePhrase(e.target.value)}
                      placeholder="Digita ELIMINA TUTTI I DATI"
                      className="font-mono text-xs"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={purgePhrase !== "ELIMINA TUTTI I DATI"}
                      onClick={() => void handlePurgeAll()}
                      className="shrink-0 border-[var(--color-danger)] text-[var(--color-danger-fg)]"
                    >
                      Svuota storico
                    </Button>
                  </div>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Encrypted Backup & Restore */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
              Backup e ripristino cifrati (.revora-backup)
            </CardTitle>
            <CardDescription>
              Archivio portabile protetto con Scrypt + AES-256-GCM e verifica di integrità SQLite.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {isAdmin ? (
              <>
                <form onSubmit={(e) => void handleCreateBackup(e)} className="space-y-2.5">
                  <label htmlFor="backup-pass" className="text-xs font-semibold">
                    Passphrase backup (min. 10 caratteri)
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      id="backup-pass"
                      type="password"
                      value={backupPassphrase}
                      onChange={(e) => setBackupPassphrase(e.target.value)}
                      placeholder="Passphrase di cifratura"
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={backupPassphrase.length < 10}
                      className="shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Scarica backup
                    </Button>
                  </div>
                </form>

                <form
                  onSubmit={(e) => void handleRestoreBackup(e)}
                  className="space-y-2.5 border-t border-[var(--color-border-subtle)] pt-4"
                >
                  <p className="text-xs font-semibold">Ripristino da archivio cifrato</p>
                  <Input
                    type="file"
                    accept=".revora-backup,application/octet-stream"
                    onChange={(e) => setRestoreFile(e.target.files?.[0] ?? null)}
                    className="text-xs"
                  />
                  <Input
                    type="password"
                    value={restorePassphrase}
                    onChange={(e) => setRestorePassphrase(e.target.value)}
                    placeholder="Passphrase archivio"
                  />
                  <label className="flex items-center gap-2 text-xs text-[var(--color-ink-secondary)]">
                    <input
                      type="checkbox"
                      checked={restoreConfirm}
                      onChange={(e) => setRestoreConfirm(e.target.checked)}
                    />
                    Confermo la sostituzione del database locale (verrà creato{" "}
                    <code className="font-mono">.pre-restore.bak</code>).
                  </label>
                  <Button
                    type="submit"
                    variant="outline"
                    size="sm"
                    disabled={!restoreFile || !restorePassphrase || !restoreConfirm}
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Verifica e ripristina
                  </Button>
                </form>
              </>
            ) : (
              <p className="text-xs text-[var(--color-ink-secondary)]">
                Backup e ripristino sono riservati al ruolo <strong>admin</strong>.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Users & Password */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
              Cambio password personale
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleChangePassword(e)} className="space-y-3">
              <Input
                type="password"
                value={curPass}
                onChange={(e) => setCurPass(e.target.value)}
                placeholder="Password attuale"
              />
              <Input
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Nuova password (min. 10 caratteri)"
              />
              <Button type="submit" variant="outline" size="sm" disabled={!curPass || newPass.length < 10}>
                Aggiorna password
              </Button>
            </form>
          </CardContent>
        </Card>

        {isAdmin ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-[var(--color-brand)]" aria-hidden="true" />
                Account operatori locali
              </CardTitle>
              <CardDescription>
                Gli operatori possono confrontare, revisionare ed esportare; non possono eliminare
                dati o modificare la sicurezza.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {users.map((u) => (
                  <Badge key={u.username} variant={u.role === "admin" ? "brand" : "neutral"}>
                    {u.username} · {u.role}
                  </Badge>
                ))}
              </div>
              <form onSubmit={(e) => void handleCreateOperator(e)} className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={newOpUser}
                  onChange={(e) => setNewOpUser(e.target.value)}
                  placeholder="username operatore"
                />
                <Input
                  type="password"
                  value={newOpPass}
                  onChange={(e) => setNewOpPass(e.target.value)}
                  placeholder="password (min. 10)"
                />
                <Button type="submit" variant="outline" size="sm" className="shrink-0">
                  Crea
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : null}
      </div>

      {/* Audit Trail */}
      {isAdmin ? (
        <Card className="overflow-hidden">
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Audit trail essenziale (privo di contenuti documentali)</CardTitle>
              <CardDescription>
                Registra accessi, confronti, revisioni umane, export, backup, cancellazioni e cambi
                configurazione senza mai salvare file, prezzi, SKU o note libere.
              </CardDescription>
            </div>
            <select
              aria-label="Filtra eventi audit"
              value={auditFilter}
              onChange={(e) => setAuditFilter(e.target.value)}
              className="h-8 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] px-2 text-xs"
            >
              <option value="ALL">Tutti gli eventi</option>
              <option value="auth_login">Login</option>
              <option value="comparison_created">Confronti</option>
              <option value="comparison_reviewed">Revisioni</option>
              <option value="export_xlsx">Export XLSX</option>
              <option value="backup_created">Backup</option>
              <option value="backup_restored">Restore</option>
              <option value="comparison_deleted">Eliminazioni</option>
              <option value="comparisons_purged">Purge retention</option>
            </select>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--color-border-default)] bg-[var(--color-canvas)]/70 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)]">
                  <th className="px-4 py-2.5">Data UTC</th>
                  <th className="px-4 py-2.5">Evento</th>
                  <th className="px-4 py-2.5">Attore</th>
                  <th className="px-4 py-2.5">Esito</th>
                  <th className="px-4 py-2.5">Target / Metadati</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-subtle)] bg-[var(--color-surface)]">
                {auditEvents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[var(--color-ink-secondary)]">
                      Nessun evento audit registrato.
                    </td>
                  </tr>
                ) : (
                  auditEvents.slice(0, 40).map((ev) => (
                    <tr key={ev.id}>
                      <td className="px-4 py-2 font-mono text-[11px] tabular-nums whitespace-nowrap text-[var(--color-ink-secondary)]">
                        {formatDateTime(ev.created_at)}
                      </td>
                      <td className="px-4 py-2 font-mono font-medium text-[var(--color-ink-primary)]">
                        {ev.event_type}
                      </td>
                      <td className="px-4 py-2 text-[var(--color-ink-primary)]">{ev.actor}</td>
                      <td className="px-4 py-2">
                        <Badge variant={ev.outcome === "ok" ? "success" : "danger"}>
                          {ev.outcome}
                        </Badge>
                      </td>
                      <td className="px-4 py-2 font-mono text-[11px] text-[var(--color-ink-secondary)]">
                        {ev.target_id ? `${ev.target_id} ` : ""}
                        {Object.keys(ev.details).length > 0 ? JSON.stringify(ev.details) : ""}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
