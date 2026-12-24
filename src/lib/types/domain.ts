import type { ComparisonResponse, ComparisonStatus, KnownAnomalyCode } from "./api";

export type AppMode = "demo" | "live" | "pilot";

export type SupportedLocale = "it" | "en";

export type BackendConnectionState = "checking" | "online" | "offline";

export type AuthStatusKind =
  | "checking"
  | "unconfigured_legacy"
  | "unauthenticated"
  | "authenticated";

export interface PilotUser {
  username: string;
  role: "admin" | "operator";
}

export interface BackendHealthState {
  state: BackendConnectionState;
  url: string;
  version: string | null;
  mode: string | null;
  latencyMs: number | null;
  checkedAt: string | null;
  errorMessage: string | null;
}

export interface ComparisonRecord {
  data: ComparisonResponse;
  source: "demo" | "live";
  createdAt: string;
  scenarioId?: "standard" | "clean" | "complex" | "synthetic_history";
  notes?: string;
}

export interface DemoSupplier {
  id: string;
  name: string;
  vatCode: string;
  category: string;
  city: string;
  comparisonsCount: number;
  anomalyComparisonsCount: number;
  reviewComparisonsCount: number;
  totalPriceExposure: string;
  currency: string;
  mostFrequentAnomaly: KnownAnomalyCode | null;
  lastComparisonId: string;
  lastStatus: ComparisonStatus;
  lastDocumentDate: string;
}

export interface AllowedUploadMeta {
  file: File;
  name: string;
  sizeBytes: number;
  extension: string;
}
