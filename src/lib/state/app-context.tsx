"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_API_BASE_URL, procurementApi, ProcurementApiError } from "@/lib/api/client";
import { DEMO_COMPARISONS } from "@/lib/fixtures/demo-catalog";
import { getDictionary, type TranslationDictionary } from "@/lib/presentation/i18n";
import type { ComparisonResponse } from "@/lib/types/api";
import type {
  AppMode,
  AuthStatusKind,
  BackendHealthState,
  ComparisonRecord,
  PilotUser,
  SupportedLocale,
} from "@/lib/types/domain";

const STORAGE_MODE_KEY = "procurement_ai_mode_v1";
const STORAGE_API_URL_KEY = "procurement_ai_api_url_v1";
const STORAGE_LIVE_CACHE_KEY = "procurement_ai_live_cache_v1";

interface AppContextValue {
  mode: AppMode;
  isBackendMode: boolean;
  setMode: (mode: AppMode) => void;
  locale: SupportedLocale;
  t: TranslationDictionary;
  apiBaseUrl: string;
  setApiBaseUrl: (url: string) => void;
  resetLocalPreferences: () => void;
  backendHealth: BackendHealthState;
  refreshBackendHealth: (overrideUrl?: string) => Promise<BackendHealthState>;
  authState: AuthStatusKind;
  authInitialized: boolean;
  authUser: PilotUser | null;
  authRequired: boolean;
  refreshAuthStatus: (overrideUrl?: string) => Promise<void>;
  setupAdminLocal: (username: string, password: string) => Promise<void>;
  loginLocal: (username: string, password: string) => Promise<void>;
  logoutLocal: () => Promise<void>;
  demoComparisons: ComparisonRecord[];
  liveComparisons: ComparisonRecord[];
  liveCacheWarning: string | null;
  activeComparisons: ComparisonRecord[];
  addLiveComparison: (comparison: ComparisonResponse) => void;
  removeLiveComparisonLocal: (comparisonId: string) => void;
  clearLiveCache: () => void;
  getComparisonRecord: (comparisonId: string) => ComparisonRecord | undefined;
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  dataRevision: number;
  bumpDataRevision: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function resolveInitialMode(): AppMode {
  const envDefault = process.env.NEXT_PUBLIC_DEFAULT_MODE;
  if (envDefault === "pilot" || envDefault === "live" || envDefault === "demo") {
    return envDefault;
  }
  return "demo";
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<AppMode>(resolveInitialMode);
  const [locale] = useState<SupportedLocale>("it");
  const [apiBaseUrl, setApiBaseUrlState] = useState<string>(DEFAULT_API_BASE_URL);
  const [liveComparisons, setLiveComparisons] = useState<ComparisonRecord[]>([]);
  const [liveCacheWarning, setLiveCacheWarning] = useState<string | null>(null);
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [dataRevision, setDataRevision] = useState(0);

  const [authState, setAuthState] = useState<AuthStatusKind>("checking");
  const [authInitialized, setAuthInitialized] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [authUser, setAuthUser] = useState<PilotUser | null>(null);

  const [backendHealth, setBackendHealth] = useState<BackendHealthState>({
    state: "checking",
    url: DEFAULT_API_BASE_URL,
    version: null,
    mode: null,
    latencyMs: null,
    checkedAt: null,
    errorMessage: null,
  });

  const refreshAuthStatus = useCallback(
    async (overrideUrl?: string, healthVersion?: string | null): Promise<void> => {
      const targetUrl = (overrideUrl ?? apiBaseUrl).trim().replace(/\/+$/, "") || DEFAULT_API_BASE_URL;
      setAuthState("checking");
      try {
        const res = await procurementApi.getAuthStatus(targetUrl);
        if (res === null) {
          // Older 0.2.x server or legacy contract mock without /auth/status
          procurementApi.setCsrfToken(null);
          setAuthRequired(false);
          setAuthInitialized(true);
          setAuthUser(null);
          setAuthState("unconfigured_legacy");
          return;
        }
        setAuthRequired(res.auth_required);
        setAuthInitialized(res.initialized);
        if (res.authenticated && res.user) {
          procurementApi.setCsrfToken(res.csrf_token);
          setAuthUser(res.user);
          setAuthState("authenticated");
        } else {
          procurementApi.setCsrfToken(null);
          setAuthUser(null);
          setAuthState("unauthenticated");
        }
      } catch {
        procurementApi.setCsrfToken(null);
        setAuthUser(null);
        // Only treat unmocked /auth/status as legacy if server explicitly reports v0.2.x;
        // RC 0.3.1+ always fails closed to unauthenticated.
        if (healthVersion && healthVersion.startsWith("0.2.")) {
          setAuthRequired(false);
          setAuthInitialized(true);
          setAuthState("unconfigured_legacy");
        } else {
          setAuthState("unauthenticated");
        }
      }
    },
    [apiBaseUrl]
  );

  const refreshBackendHealth = useCallback(
    async (overrideUrl?: string): Promise<BackendHealthState> => {
      const targetUrl = (overrideUrl ?? apiBaseUrl).trim().replace(/\/+$/, "") || DEFAULT_API_BASE_URL;
      setBackendHealth((prev) => ({
        ...prev,
        state: "checking",
        url: targetUrl,
      }));

      try {
        const { data, latencyMs } = await procurementApi.checkHealth(targetUrl);
        const next: BackendHealthState = {
          state: "online",
          url: targetUrl,
          version: data.version,
          mode: data.mode,
          latencyMs,
          checkedAt: new Date().toISOString(),
          errorMessage: null,
        };
        setBackendHealth(next);
        await refreshAuthStatus(targetUrl, data.version);
        return next;
      } catch (err) {
        const msg =
          err instanceof ProcurementApiError
            ? err.message
            : "Impossibile contattare il backend locale.";
        procurementApi.setCsrfToken(null);
        setAuthUser(null);
        const next: BackendHealthState = {
          state: "offline",
          url: targetUrl,
          version: null,
          mode: null,
          latencyMs: null,
          checkedAt: new Date().toISOString(),
          errorMessage: msg,
        };
        setBackendHealth(next);
        return next;
      }
    },
    [apiBaseUrl, refreshAuthStatus]
  );

  // Hydrate persisted preferences and optional ?mode=demo|live|pilot URL param on mount
  useEffect(() => {
    let resolvedUrl = DEFAULT_API_BASE_URL;
    try {
      const params = new URLSearchParams(window.location.search);
      const queryMode = params.get("mode");
      const savedMode = window.localStorage.getItem(STORAGE_MODE_KEY);
      if (queryMode === "live" || queryMode === "demo" || queryMode === "pilot") {
        setModeState(queryMode);
        window.localStorage.setItem(STORAGE_MODE_KEY, queryMode);
      } else if (savedMode === "live" || savedMode === "demo" || savedMode === "pilot") {
        setModeState(savedMode);
      }

      const savedUrl = window.localStorage.getItem(STORAGE_API_URL_KEY);
      if (savedUrl && savedUrl.trim().length > 0) {
        resolvedUrl = savedUrl.trim().replace(/\/+$/, "");
        setApiBaseUrlState(resolvedUrl);
      }

      const savedLiveCache = window.localStorage.getItem(STORAGE_LIVE_CACHE_KEY);
      if (savedLiveCache) {
        const parsed = JSON.parse(savedLiveCache) as ComparisonRecord[];
        if (Array.isArray(parsed)) {
          setLiveComparisons(parsed);
        }
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }

    void refreshBackendHealth(resolvedUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bumpDataRevision = useCallback(() => {
    setDataRevision((n) => n + 1);
  }, []);

  const setupAdminLocal = useCallback(
    async (username: string, password: string) => {
      const res = await procurementApi.authSetup(username, password, apiBaseUrl);
      procurementApi.setCsrfToken(res.csrf_token);
      setAuthInitialized(true);
      setAuthRequired(true);
      setAuthUser(res.user);
      setAuthState("authenticated");
      bumpDataRevision();
    },
    [apiBaseUrl, bumpDataRevision]
  );

  const loginLocal = useCallback(
    async (username: string, password: string) => {
      const res = await procurementApi.authLogin(username, password, apiBaseUrl);
      procurementApi.setCsrfToken(res.csrf_token);
      setAuthInitialized(true);
      setAuthRequired(true);
      setAuthUser(res.user);
      setAuthState("authenticated");
      bumpDataRevision();
    },
    [apiBaseUrl, bumpDataRevision]
  );

  const logoutLocal = useCallback(async () => {
    try {
      await procurementApi.authLogout(apiBaseUrl);
    } finally {
      procurementApi.setCsrfToken(null);
      setAuthUser(null);
      setAuthState("unauthenticated");
      bumpDataRevision();
    }
  }, [apiBaseUrl, bumpDataRevision]);

  const setMode = useCallback((nextMode: AppMode) => {
    setModeState(nextMode);
    try {
      window.localStorage.setItem(STORAGE_MODE_KEY, nextMode);
    } catch {
      // ignore
    }
  }, []);

  const setApiBaseUrl = useCallback((nextUrl: string) => {
    const clean = nextUrl.trim().replace(/\/+$/, "") || DEFAULT_API_BASE_URL;
    setApiBaseUrlState(clean);
    try {
      window.localStorage.setItem(STORAGE_API_URL_KEY, clean);
    } catch {
      // ignore
    }
  }, []);

  const addLiveComparison = useCallback((comparison: ComparisonResponse) => {
    const entry: ComparisonRecord = {
      data: comparison,
      source: "live",
      createdAt: comparison.created_at ?? new Date().toISOString(),
    };
    setLiveComparisons((prev) => {
      const filtered = prev.filter((item) => item.data.comparison_id !== comparison.comparison_id);
      const next = [entry, ...filtered].slice(0, 150);
      try {
        window.localStorage.setItem(STORAGE_LIVE_CACHE_KEY, JSON.stringify(next));
        setLiveCacheWarning(null);
      } catch {
        setLiveCacheWarning(
          "Cache locale del browser piena: il confronto rimane salvato nel database cifrato del backend."
        );
      }
      return next;
    });
    setDataRevision((n) => n + 1);
  }, []);

  const removeLiveComparisonLocal = useCallback((comparisonId: string) => {
    setLiveComparisons((prev) => {
      const next = prev.filter((item) => item.data.comparison_id !== comparisonId);
      try {
        window.localStorage.setItem(STORAGE_LIVE_CACHE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setDataRevision((n) => n + 1);
  }, []);

  const clearLiveCache = useCallback(() => {
    setLiveComparisons([]);
    setLiveCacheWarning(null);
    try {
      window.localStorage.removeItem(STORAGE_LIVE_CACHE_KEY);
    } catch {
      // ignore
    }
    setDataRevision((n) => n + 1);
  }, []);

  const resetLocalPreferences = useCallback(() => {
    setModeState("demo");
    setApiBaseUrlState(DEFAULT_API_BASE_URL);
    setLiveComparisons([]);
    setLiveCacheWarning(null);
    try {
      window.localStorage.removeItem(STORAGE_MODE_KEY);
      window.localStorage.removeItem(STORAGE_API_URL_KEY);
      window.localStorage.removeItem(STORAGE_LIVE_CACHE_KEY);
    } catch {
      // ignore
    }
    void refreshBackendHealth(DEFAULT_API_BASE_URL);
  }, [refreshBackendHealth]);

  const isBackendMode = mode === "live" || mode === "pilot";

  const activeComparisons = useMemo(
    () => (mode === "demo" ? DEMO_COMPARISONS : liveComparisons),
    [mode, liveComparisons]
  );

  const getComparisonRecord = useCallback(
    (comparisonId: string): ComparisonRecord | undefined => {
      if (isBackendMode) {
        return liveComparisons.find((c) => c.data.comparison_id === comparisonId);
      }
      return (
        DEMO_COMPARISONS.find((c) => c.data.comparison_id === comparisonId) ??
        liveComparisons.find((c) => c.data.comparison_id === comparisonId)
      );
    },
    [isBackendMode, liveComparisons]
  );

  const t = useMemo(() => getDictionary(locale), [locale]);

  const value = useMemo<AppContextValue>(
    () => ({
      mode,
      isBackendMode,
      setMode,
      locale,
      t,
      apiBaseUrl,
      setApiBaseUrl,
      resetLocalPreferences,
      backendHealth,
      refreshBackendHealth,
      authState,
      authInitialized,
      authUser,
      authRequired,
      refreshAuthStatus,
      setupAdminLocal,
      loginLocal,
      logoutLocal,
      demoComparisons: DEMO_COMPARISONS,
      liveComparisons,
      liveCacheWarning,
      activeComparisons,
      addLiveComparison,
      removeLiveComparisonLocal,
      clearLiveCache,
      getComparisonRecord,
      globalSearchQuery,
      setGlobalSearchQuery,
      dataRevision,
      bumpDataRevision,
    }),
    [
      mode,
      isBackendMode,
      setMode,
      locale,
      t,
      apiBaseUrl,
      setApiBaseUrl,
      resetLocalPreferences,
      backendHealth,
      refreshBackendHealth,
      authState,
      authInitialized,
      authUser,
      authRequired,
      refreshAuthStatus,
      setupAdminLocal,
      loginLocal,
      logoutLocal,
      liveComparisons,
      liveCacheWarning,
      activeComparisons,
      addLiveComparison,
      removeLiveComparisonLocal,
      clearLiveCache,
      getComparisonRecord,
      globalSearchQuery,
      dataRevision,
      bumpDataRevision,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
