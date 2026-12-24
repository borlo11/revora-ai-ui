import { parseContentDispositionFilename } from "@/lib/presentation/formatters";
import {
  apiErrorResponseSchema,
  comparisonResponseSchema,
  examplesResponseSchema,
  healthResponseSchema,
} from "@/lib/schemas/api-schemas";
import type {
  ApiErrorBody,
  AuditEventItem,
  AuthSessionResponse,
  AuthStatusResponse,
  ComparisonListResponse,
  ComparisonResponse,
  ComparisonReviewMetadata,
  ExamplesResponse,
  HealthResponse,
  PilotSettingsResponse,
  ReviewDecision,
} from "@/lib/types/api";

export const DEFAULT_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") || "http://127.0.0.1:8000";

let activeCsrfToken: string | null = null;

export class ProcurementApiError extends Error {
  public readonly code: string;
  public readonly status: number | null;
  public readonly details: string[];
  public readonly isNetworkError: boolean;

  constructor(params: {
    code: string;
    message: string;
    status?: number | null;
    details?: string[];
    isNetworkError?: boolean;
  }) {
    super(params.message);
    this.name = "ProcurementApiError";
    this.code = params.code;
    this.status = params.status ?? null;
    this.details = params.details ?? [];
    this.isNetworkError = params.isNetworkError ?? false;
  }
}

function normalizeBaseUrl(baseUrl?: string): string {
  const trimmed = (baseUrl || DEFAULT_API_BASE_URL).trim();
  return trimmed.replace(/\/+$/, "");
}

async function readJsonSafely(response: Response, endpointLabel: string): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new ProcurementApiError({
      code: "INVALID_JSON_PAYLOAD",
      message: `La risposta di ${endpointLabel} non contiene JSON valido.`,
      status: response.status,
      details: [],
    });
  }
}

async function parseErrorResponse(response: Response): Promise<ProcurementApiError> {
  try {
    const raw = await response.json();
    const parsed = apiErrorResponseSchema.safeParse(raw);
    if (parsed.success) {
      const err: ApiErrorBody = parsed.data.error;
      return new ProcurementApiError({
        code: err.code,
        message: err.message,
        status: response.status,
        details: err.details,
        isNetworkError: false,
      });
    }
  } catch {
    // Response body is not JSON
  }

  return new ProcurementApiError({
    code: `HTTP_${response.status}`,
    message: `Il backend locale ha risposto con stato HTTP ${response.status} (${response.statusText || "errore"}).`,
    status: response.status,
    details: [],
    isNetworkError: false,
  });
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 15000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers ?? {});
  if (
    activeCsrfToken &&
    activeCsrfToken !== "disabled" &&
    (method === "POST" || method === "PATCH" || method === "DELETE" || method === "PUT")
  ) {
    headers.set("X-CSRF-Token", activeCsrfToken);
  }

  try {
    return await fetch(url, {
      ...init,
      headers,
      credentials: "include",
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ProcurementApiError({
        code: "BACKEND_TIMEOUT",
        message:
          "Timeout durante la connessione al backend locale. Verifica che il servizio sia attivo e responsivo.",
        isNetworkError: true,
      });
    }
    throw new ProcurementApiError({
      code: "BACKEND_UNREACHABLE",
      message:
        "Backend locale non raggiungibile. Assicurati che il server sia avviato sull'indirizzo configurato.",
      isNetworkError: true,
    });
  } finally {
    clearTimeout(timer);
  }
}

export interface ListComparisonsParams {
  page?: number;
  pageSize?: number;
  status?: string;
  reviewStatus?: string;
  sourceMode?: string;
  q?: string;
  supplier?: string;
  sortBy?: "created_at" | "status" | "discrepancy_lines" | "review_lines" | "total_lines" | "price_exposure";
  sortDir?: "asc" | "desc";
}

/**
 * Centralized API v1 client adapter (RC 0.3.0).
 * Strictly connects to the configured local backend URL with ZERO silent fallback to demo fixtures.
 * Uses HttpOnly session cookies (credentials: "include") + in-memory X-CSRF-Token header.
 */
export const procurementApi = {
  setCsrfToken(token: string | null): void {
    activeCsrfToken = token;
  },

  async checkHealth(baseUrl?: string): Promise<{ data: HealthResponse; latencyMs: number }> {
    const root = normalizeBaseUrl(baseUrl);
    const start = performance.now();
    const response = await fetchWithTimeout(`${root}/api/v1/health`, { method: "GET" }, 4500);
    const latencyMs = Math.round(performance.now() - start);

    if (!response.ok) {
      throw await parseErrorResponse(response);
    }

    const raw = await readJsonSafely(response, "/api/v1/health");
    const parsed = healthResponseSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ProcurementApiError({
        code: "INVALID_HEALTH_PAYLOAD",
        message: "Risposta /api/v1/health non conforme al contratto API v1.",
        status: response.status,
        details: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
      });
    }

    return { data: parsed.data, latencyMs };
  },

  async getAuthStatus(baseUrl?: string): Promise<AuthStatusResponse | null> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(`${root}/api/v1/auth/status`, { method: "GET" }, 5000);
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw await parseErrorResponse(response);
    }
    return (await readJsonSafely(response, "/api/v1/auth/status")) as AuthStatusResponse;
  },

  async authSetup(username: string, password: string, baseUrl?: string): Promise<AuthSessionResponse> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(`${root}/api/v1/auth/setup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!response.ok) throw await parseErrorResponse(response);
    return (await readJsonSafely(response, "/api/v1/auth/setup")) as AuthSessionResponse;
  },

  async authLogin(username: string, password: string, baseUrl?: string): Promise<AuthSessionResponse> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(`${root}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!response.ok) throw await parseErrorResponse(response);
    return (await readJsonSafely(response, "/api/v1/auth/login")) as AuthSessionResponse;
  },

  async authLogout(baseUrl?: string): Promise<void> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(`${root}/api/v1/auth/logout`, { method: "POST" });
    if (!response.ok && response.status !== 401) {
      throw await parseErrorResponse(response);
    }
    activeCsrfToken = null;
  },

  async authChangePassword(
    currentPassword: string,
    newPassword: string,
    baseUrl?: string
  ): Promise<void> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(`${root}/api/v1/auth/change-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    });
    if (!response.ok) throw await parseErrorResponse(response);
    activeCsrfToken = null;
  },

  async listUsers(baseUrl?: string): Promise<{ users: { username: string; role: string; created_at: string }[] }> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(`${root}/api/v1/auth/users`, { method: "GET" });
    if (!response.ok) throw await parseErrorResponse(response);
    return (await readJsonSafely(response, "/api/v1/auth/users")) as {
      users: { username: string; role: string; created_at: string }[];
    };
  },

  async createOperator(username: string, password: string, baseUrl?: string): Promise<{ username: string; role: string }> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(`${root}/api/v1/auth/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!response.ok) throw await parseErrorResponse(response);
    return (await readJsonSafely(response, "/api/v1/auth/users")) as {
      username: string;
      role: string;
    };
  },

  async getExamples(baseUrl?: string): Promise<ExamplesResponse> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(`${root}/api/v1/examples`, { method: "GET" }, 8000);
    if (!response.ok) throw await parseErrorResponse(response);
    const raw = await readJsonSafely(response, "/api/v1/examples");
    const parsed = examplesResponseSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ProcurementApiError({
        code: "INVALID_EXAMPLES_PAYLOAD",
        message: "Risposta /api/v1/examples non conforme al contratto API v1.",
        status: response.status,
        details: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
      });
    }
    return parsed.data;
  },

  async runExampleComparison(exampleId: string, baseUrl?: string): Promise<ComparisonResponse> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(
      `${root}/api/v1/examples/${encodeURIComponent(exampleId)}/compare`,
      { method: "POST" },
      25000
    );
    if (!response.ok) throw await parseErrorResponse(response);
    const raw = await readJsonSafely(response, `/api/v1/examples/${exampleId}/compare`);
    const parsed = comparisonResponseSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ProcurementApiError({
        code: "INVALID_COMPARISON_PAYLOAD",
        message: "Risposta di confronto esempio non conforme al contratto API v1.",
        status: response.status,
        details: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
      });
    }
    return parsed.data;
  },

  async compareDocuments(
    purchaseOrder: File,
    confirmation: File,
    baseUrl?: string
  ): Promise<ComparisonResponse> {
    const root = normalizeBaseUrl(baseUrl);
    const formData = new FormData();
    formData.append("purchase_order", purchaseOrder);
    formData.append("confirmation", confirmation);

    const response = await fetchWithTimeout(
      `${root}/api/v1/compare`,
      { method: "POST", body: formData },
      60000
    );
    if (!response.ok) throw await parseErrorResponse(response);
    const raw = await readJsonSafely(response, "/api/v1/compare");
    const parsed = comparisonResponseSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ProcurementApiError({
        code: "INVALID_COMPARISON_PAYLOAD",
        message: "La risposta del backend per /api/v1/compare non rispetta lo schema API v1.",
        status: response.status,
        details: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
      });
    }
    return parsed.data;
  },

  async listComparisons(
    params: ListComparisonsParams = {},
    baseUrl?: string
  ): Promise<ComparisonListResponse> {
    const root = normalizeBaseUrl(baseUrl);
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.pageSize) qs.set("page_size", String(params.pageSize));
    if (params.status && params.status !== "ALL") qs.set("status", params.status);
    if (params.reviewStatus && params.reviewStatus !== "ALL")
      qs.set("review_status", params.reviewStatus);
    if (params.sourceMode && params.sourceMode !== "ALL") qs.set("source_mode", params.sourceMode);
    if (params.q?.trim()) qs.set("q", params.q.trim());
    if (params.supplier && params.supplier !== "ALL") qs.set("supplier", params.supplier);
    if (params.sortBy) qs.set("sort_by", params.sortBy);
    if (params.sortDir) qs.set("sort_dir", params.sortDir);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    const response = await fetchWithTimeout(`${root}/api/v1/comparisons${suffix}`, { method: "GET" }, 15000);
    if (!response.ok) throw await parseErrorResponse(response);
    return (await readJsonSafely(response, "/api/v1/comparisons")) as ComparisonListResponse;
  },

  async getComparison(comparisonId: string, baseUrl?: string): Promise<ComparisonResponse> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(
      `${root}/api/v1/comparisons/${encodeURIComponent(comparisonId)}`,
      { method: "GET" },
      15000
    );
    if (!response.ok) throw await parseErrorResponse(response);
    const raw = await readJsonSafely(response, `/api/v1/comparisons/${comparisonId}`);
    const parsed = comparisonResponseSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ProcurementApiError({
        code: "INVALID_COMPARISON_PAYLOAD",
        message: "Dati del confronto non conformi al contratto API v1.",
        status: response.status,
        details: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
      });
    }
    return parsed.data;
  },

  async getComparisonReview(
    comparisonId: string,
    baseUrl?: string
  ): Promise<ComparisonReviewMetadata | null> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(
      `${root}/api/v1/comparisons/${encodeURIComponent(comparisonId)}/review`,
      { method: "GET" },
      10000
    );
    if (response.status === 404) return null;
    if (!response.ok) throw await parseErrorResponse(response);
    return (await readJsonSafely(response, "review")) as ComparisonReviewMetadata;
  },

  async updateComparisonReview(
    comparisonId: string,
    decision: ReviewDecision,
    note: string,
    baseUrl?: string
  ): Promise<ComparisonReviewMetadata> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(
      `${root}/api/v1/comparisons/${encodeURIComponent(comparisonId)}/review`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, note: note.trim() || null }),
      },
      15000
    );
    if (!response.ok) throw await parseErrorResponse(response);
    return (await readJsonSafely(response, "review update")) as ComparisonReviewMetadata;
  },

  async deleteComparison(comparisonId: string, baseUrl?: string): Promise<void> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(
      `${root}/api/v1/comparisons/${encodeURIComponent(comparisonId)}`,
      { method: "DELETE" },
      20000
    );
    if (!response.ok) throw await parseErrorResponse(response);
  },

  async purgeComparisons(
    deleteAll: boolean,
    confirmPhrase: string | null,
    baseUrl?: string
  ): Promise<{ deleted_count: number }> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(
      `${root}/api/v1/comparisons/purge`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delete_all: deleteAll, confirm_phrase: confirmPhrase }),
      },
      30000
    );
    if (!response.ok) throw await parseErrorResponse(response);
    return (await readJsonSafely(response, "purge")) as { deleted_count: number };
  },

  async getPilotSettings(baseUrl?: string): Promise<PilotSettingsResponse> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(`${root}/api/v1/settings/pilot`, { method: "GET" });
    if (!response.ok) throw await parseErrorResponse(response);
    return (await readJsonSafely(response, "pilot settings")) as PilotSettingsResponse;
  },

  async updatePilotSettings(
    payload: { company_name?: string; date_convention_note?: string; retention_days?: number },
    baseUrl?: string
  ): Promise<PilotSettingsResponse> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(`${root}/api/v1/settings/pilot`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw await parseErrorResponse(response);
    return (await readJsonSafely(response, "pilot settings update")) as PilotSettingsResponse;
  },

  async getAuditEvents(
    limit = 100,
    eventType = "ALL",
    baseUrl?: string
  ): Promise<{ events: AuditEventItem[] }> {
    const root = normalizeBaseUrl(baseUrl);
    const qs = new URLSearchParams({ limit: String(limit) });
    if (eventType && eventType !== "ALL") qs.set("event_type", eventType);
    const response = await fetchWithTimeout(`${root}/api/v1/audit?${qs.toString()}`, {
      method: "GET",
    });
    if (!response.ok) throw await parseErrorResponse(response);
    return (await readJsonSafely(response, "audit")) as { events: AuditEventItem[] };
  },

  async createBackup(
    passphrase: string,
    baseUrl?: string
  ): Promise<{ blob: Blob; filename: string; sha256: string }> {
    const root = normalizeBaseUrl(baseUrl);
    const response = await fetchWithTimeout(
      `${root}/api/v1/admin/backup`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passphrase }),
      },
      60000
    );
    if (!response.ok) throw await parseErrorResponse(response);
    const blob = await response.blob();
    const filename = parseContentDispositionFilename(
      response.headers.get("content-disposition"),
      "revora-pilot.revora-backup"
    );
    const sha256 = response.headers.get("x-backup-sha256") ?? "";
    return { blob, filename, sha256 };
  },

  async restoreBackup(
    file: File,
    passphrase: string,
    confirmReplace: boolean,
    baseUrl?: string
  ): Promise<{ restored_comparisons: number; integrity: string }> {
    const root = normalizeBaseUrl(baseUrl);
    const form = new FormData();
    form.append("backup_file", file);
    form.append("passphrase", passphrase);
    form.append("confirm_replace", confirmReplace ? "true" : "false");
    const response = await fetchWithTimeout(
      `${root}/api/v1/admin/restore`,
      { method: "POST", body: form },
      60000
    );
    if (!response.ok) throw await parseErrorResponse(response);
    return (await readJsonSafely(response, "restore")) as {
      restored_comparisons: number;
      integrity: string;
    };
  },

  getExportXlsxUrl(comparisonId: string, baseUrl?: string): string {
    const root = normalizeBaseUrl(baseUrl);
    return `${root}/api/v1/comparisons/${encodeURIComponent(comparisonId)}/export.xlsx`;
  },

  async downloadExportXlsx(
    comparisonId: string,
    baseUrl?: string,
    fallbackFilename?: string
  ): Promise<{ blob: Blob; filename: string }> {
    const url = this.getExportXlsxUrl(comparisonId, baseUrl);
    const response = await fetchWithTimeout(url, { method: "GET" }, 30000);
    if (!response.ok) throw await parseErrorResponse(response);
    const contentType = response.headers.get("content-type") ?? "";
    const blob = await response.blob();
    if (
      blob.size === 0 ||
      (!contentType.includes("spreadsheetml") && !contentType.includes("octet-stream"))
    ) {
      throw new ProcurementApiError({
        code: "INVALID_EXPORT_PAYLOAD",
        message: "Il backend ha restituito un export Excel vuoto o con tipo MIME inatteso.",
        status: response.status,
        details: [contentType || "Content-Type assente"],
      });
    }
    const filename = parseContentDispositionFilename(
      response.headers.get("content-disposition"),
      fallbackFilename ?? `${comparisonId}.xlsx`
    );
    return { blob, filename };
  },
};
