/**
 * Procurement AI — API Contract v1 Types (aligned with Backend 0.2.1 RC)
 *
 * Strict representation of the backend REST API v1.
 * Decimal strings (prices, quantities, deltas, price_exposure, net totals)
 * are preserved verbatim and must never be mutated with floating-point math.
 */

export type ComparisonStatus = "MATCH" | "DISCREPANCY" | "REVIEW_REQUIRED" | "ERROR";

export type AnomalySeverity = "INFO" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type KnownAnomalyCode =
  | "PRICE_MISMATCH"
  | "QUANTITY_MISMATCH"
  | "DELIVERY_DELAY"
  | "DELIVERY_EARLY"
  | "MISSING_LINE"
  | "EXTRA_LINE"
  | "DISCOUNT_MISMATCH"
  | "PRICE_BASIS_UNKNOWN"
  | "UNIT_MISMATCH"
  | "SKU_MISMATCH"
  | "AMBIGUOUS_SKU"
  | "AMBIGUOUS_MATCH"
  | "AMBIGUOUS_DATE"
  | "DUPLICATE_LINE"
  | "SPLIT_LINE"
  | "MISSING_FIELD"
  | "CURRENCY_MISMATCH"
  | "SUPPLIER_MISMATCH"
  | "ORDER_REFERENCE_MISMATCH"
  | "DOCUMENT_TYPE_MISMATCH"
  | "REVISION_MISMATCH"
  | "PAYMENT_TERMS_MISMATCH"
  | "DELIVERY_TERMS_MISMATCH"
  | "FIELD_REVIEW_REQUIRED"
  | "PDF_TOTAL_MISMATCH"
  | "PDF_TOTAL_UNREADABLE"
  | (string & {});

export interface HealthResponse {
  status: string;
  version: string;
  mode: string;
}

export interface ExampleScenarioSummary {
  id: string;
  name: string;
  description?: string;
}

export interface ExamplesResponse {
  examples: ExampleScenarioSummary[];
}

export interface DocumentLineValues {
  line_id?: string | null;
  order_line_reference?: string | null;
  sku?: string | null;
  supplier_sku?: string | null;
  description?: string | null;
  quantity: string | null;
  unit: string | null;
  unit_price: string | null;
  discount_percent?: string | null;
  net_unit_price?: string | null;
  delivery_date: string | null;
  source_page?: number | null;
  source_row?: number | null;
  discount?: string | null;
  source_reference?: string | null;
}

export interface LineAnomaly {
  code: KnownAnomalyCode;
  severity: AnomalySeverity;
  field: string;
  expected: string | null;
  actual: string | null;
  delta: string | null;
  message: string;
}

export interface LineMeasures {
  discount_delta_points?: string | null;
  discount_relative_percent?: string | null;
  discount_cost_impact?: string | null;
  unit_price_delta?: string | null;
  price_delta_percent?: string | null;
  quantity_delta?: string | null;
  delivery_days?: number | null;
  common_quantity?: string | null;
  price_variation?: string | null;
  ordered_net_total?: string | null;
  confirmed_net_total?: string | null;
}

export interface ComparisonLine {
  id: string;
  sku: string | null;
  description: string | null;
  status: ComparisonStatus;
  ordered: DocumentLineValues | null;
  confirmed: DocumentLineValues | null;
  anomalies: LineAnomaly[];
  method?: string | null;
  comparison_basis?: string | null;
  suggestion?: string | null;
  measures?: LineMeasures;
  confirmation_parts?: DocumentLineValues[];
}

export interface ComparisonSummary {
  total_lines: number;
  matched_lines: number;
  discrepancy_lines: number;
  review_lines: number;
  price_exposure: string | null;
  processing_ms: number;
  ordered_net_total?: string | null;
  confirmed_net_total?: string | null;
  comparable_lines?: number;
}

export interface ComparisonWarning {
  code?: string;
  message: string;
  severity?: AnomalySeverity;
}

export interface ComparisonResponse {
  comparison_id: string;
  status: ComparisonStatus;
  currency: string | null;
  purchase_order_number: string | null;
  confirmation_number: string | null;
  supplier_name: string | null;
  summary: ComparisonSummary;
  lines: ComparisonLine[];
  warnings: (string | ComparisonWarning)[];
  document_anomalies?: LineAnomaly[];
  headers?: Record<string, Record<string, string | null>>;
  created_at?: string;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details: string[];
}

export interface ApiErrorResponse {
  error: ApiErrorBody;
}

export type ReviewDecision = "PENDING" | "CONFIRMED" | "DISPUTED" | "NEEDS_INFO";

export interface AuthStatusResponse {
  auth_required: boolean;
  initialized: boolean;
  authenticated: boolean;
  user: { username: string; role: "admin" | "operator" } | null;
  csrf_token: string | null;
  expires_at: string | null;
}

export interface AuthSessionResponse {
  authenticated: boolean;
  user: { username: string; role: "admin" | "operator" };
  csrf_token: string;
  expires_at: string;
}

export interface ComparisonReviewMetadata {
  comparison_id?: string;
  review_status: ReviewDecision;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  created_at?: string | null;
  source_mode?: string;
}

export interface ComparisonListItem {
  comparison_id: string;
  created_at: string;
  status: ComparisonStatus;
  source_mode: string;
  currency: string | null;
  purchase_order_number: string | null;
  confirmation_number: string | null;
  supplier_name: string | null;
  document_anomalies_count: number;
  review_status: ReviewDecision;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  summary: {
    total_lines: number;
    matched_lines: number;
    discrepancy_lines: number;
    review_lines: number;
    comparable_lines: number;
    price_exposure: string | null;
  };
}

export interface ServerSupplierStat {
  supplier_name: string;
  comparisons: number;
  discrepancies: number;
  reviews: number;
  total_anomalies: number;
  exposures_by_currency: Record<string, string>;
  uncalculable_exposures: number;
  top_anomaly_code: string | null;
  last_created_at: string;
  last_status: ComparisonStatus;
  last_comparison_id: string;
}

export interface ComparisonListStats {
  total_comparisons: number;
  matched: number;
  discrepancy: number;
  review_required: number;
  pending_review: number;
  confirmed_by_human: number;
  disputed_by_human: number;
  needs_info: number;
  total_lines: number;
  matched_lines: number;
  discrepancy_lines: number;
  review_lines: number;
  exposures_by_currency: Record<string, string>;
  uncalculable_exposures: number;
  anomalies_by_code: Record<string, number>;
  suppliers: ServerSupplierStat[];
}

export interface ComparisonListResponse {
  items: ComparisonListItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  stats: ComparisonListStats;
}

export interface PilotSettingsResponse {
  company_name: string;
  date_convention_note: string;
  retention_days: number;
  encryption_enabled: boolean;
  encryption_scheme: string;
  key_storage: string;
  auth_required: boolean;
  db_row_count: number;
  db_size_bytes: number;
  expired_count: number;
  authorized_sku_suppliers_count: number;
}

export interface AuditEventItem {
  id: number;
  created_at: string;
  event_type: string;
  actor: string;
  target_id: string | null;
  outcome: string;
  details: Record<string, string | number | boolean | null>;
}
