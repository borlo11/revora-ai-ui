import { z } from "zod";

export const comparisonStatusSchema = z.enum([
  "MATCH",
  "DISCREPANCY",
  "REVIEW_REQUIRED",
  "ERROR",
]);

export const anomalySeveritySchema = z.enum([
  "INFO",
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
]);

export const healthResponseSchema = z.object({
  status: z.string(),
  version: z.string(),
  mode: z.string(),
});

export const exampleScenarioSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
});

export const examplesResponseSchema = z.object({
  examples: z.array(exampleScenarioSummarySchema),
});

export const documentLineValuesSchema = z.object({
  line_id: z.string().nullable().optional(),
  order_line_reference: z.string().nullable().optional(),
  sku: z.string().nullable().optional(),
  supplier_sku: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  quantity: z.string().nullable().default(null),
  unit: z.string().nullable().default(null),
  unit_price: z.string().nullable().default(null),
  discount_percent: z.string().nullable().optional(),
  net_unit_price: z.string().nullable().optional(),
  delivery_date: z.string().nullable().default(null),
  source_page: z.number().int().positive().nullable().optional(),
  source_row: z.number().int().positive().nullable().optional(),
  discount: z.string().nullable().optional(),
  source_reference: z.string().nullable().optional(),
});

export const lineAnomalySchema = z.object({
  code: z.string(),
  severity: anomalySeveritySchema,
  field: z.string(),
  expected: z.string().nullable().default(null),
  actual: z.string().nullable().default(null),
  delta: z.string().nullable().default(null),
  message: z.string(),
});

export const lineMeasuresSchema = z.object({
  discount_delta_points: z.string().nullable().optional(),
  discount_relative_percent: z.string().nullable().optional(),
  discount_cost_impact: z.string().nullable().optional(),
  unit_price_delta: z.string().nullable().optional(),
  price_delta_percent: z.string().nullable().optional(),
  quantity_delta: z.string().nullable().optional(),
  delivery_days: z.number().int().nullable().optional(),
  common_quantity: z.string().nullable().optional(),
  price_variation: z.string().nullable().optional(),
  ordered_net_total: z.string().nullable().optional(),
  confirmed_net_total: z.string().nullable().optional(),
});

export const comparisonLineSchema = z.object({
  id: z.string(),
  sku: z.string().nullable().default(null),
  description: z.string().nullable().default(null),
  status: comparisonStatusSchema,
  ordered: documentLineValuesSchema.nullable(),
  confirmed: documentLineValuesSchema.nullable(),
  anomalies: z.array(lineAnomalySchema),
  method: z.string().nullable().optional(),
  comparison_basis: z.string().nullable().optional(),
  suggestion: z.string().nullable().optional(),
  measures: lineMeasuresSchema.optional(),
  confirmation_parts: z.array(documentLineValuesSchema).optional(),
});

export const comparisonSummarySchema = z.object({
  total_lines: z.number().int().nonnegative(),
  matched_lines: z.number().int().nonnegative(),
  discrepancy_lines: z.number().int().nonnegative(),
  review_lines: z.number().int().nonnegative(),
  price_exposure: z.string().nullable(),
  processing_ms: z.number().nonnegative(),
  ordered_net_total: z.string().nullable().optional(),
  confirmed_net_total: z.string().nullable().optional(),
  comparable_lines: z.number().int().nonnegative().optional(),
});

export const comparisonWarningSchema = z.union([
  z.string(),
  z.object({
    code: z.string().optional(),
    message: z.string(),
    severity: anomalySeveritySchema.optional(),
  }),
]);

export const comparisonResponseSchema = z.object({
  comparison_id: z.string(),
  status: comparisonStatusSchema,
  currency: z.string().nullable(),
  purchase_order_number: z.string().nullable(),
  confirmation_number: z.string().nullable(),
  supplier_name: z.string().nullable(),
  summary: comparisonSummarySchema,
  lines: z.array(comparisonLineSchema),
  warnings: z.array(comparisonWarningSchema).default([]),
  document_anomalies: z.array(lineAnomalySchema).optional(),
  headers: z.record(z.string(), z.record(z.string(), z.string().nullable())).optional(),
  created_at: z.string().optional(),
});

export const apiErrorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.array(z.string()).default([]),
  }),
});

export const ALLOWED_EXTENSIONS = ["csv", "xlsx", "pdf", "json"] as const;
/** Aligned strictly with Backend RC 0.2.1 MAX_FILE = 5 * 1024**2 (5 MiB). */
export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;

export function validateUploadFile(file: File): { valid: true; extension: string } | { valid: false; error: string } {
  const parts = file.name.split(".");
  const ext = parts.length > 1 ? (parts[parts.length - 1] ?? "").toLowerCase() : "";

  if (!ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number])) {
    return {
      valid: false,
      error: `Formato non supportato (.${ext || "sconosciuto"}). Formati accettati: CSV, XLSX, PDF, JSON.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: "Il file selezionato è vuoto (0 byte). Seleziona un documento valido.",
    };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      error: "Il file supera il limite massimo locale di 5 MiB consentito dal backend.",
    };
  }

  return { valid: true, extension: ext };
}
