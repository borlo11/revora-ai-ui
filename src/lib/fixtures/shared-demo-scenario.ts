import type { ComparisonResponse } from "@/lib/types/api";

/**
 * Shared Demo Scenario (Section 12 of Phase 02D specification)
 * Synthetic data strictly labeled as "Dati dimostrativi".
 *
 * PO-2026-001 vs CO-2026-001 — Fornitore Demo — EUR
 * 5 lines | 1 matched | 4 discrepancies | 0 review | 70.00 EUR price exposure
 */
export const SHARED_STANDARD_COMPARISON: ComparisonResponse = {
  comparison_id: "cmp_001",
  status: "DISCREPANCY",
  currency: "EUR",
  purchase_order_number: "PO-2026-001",
  confirmation_number: "CO-2026-001",
  supplier_name: "Fornitore Demo",
  created_at: "2026-12-22T09:15:00Z",
  summary: {
    total_lines: 5,
    matched_lines: 1,
    discrepancy_lines: 4,
    review_lines: 0,
    price_exposure: "70.00",
    processing_ms: 250,
  },
  lines: [
    {
      id: "L001",
      sku: "A120",
      description: "Valvola industriale",
      status: "DISCREPANCY",
      ordered: {
        quantity: "100",
        unit: "PZ",
        unit_price: "12.50",
        delivery_date: "2027-01-15",
      },
      confirmed: {
        quantity: "100",
        unit: "PZ",
        unit_price: "13.20",
        delivery_date: "2027-01-15",
      },
      anomalies: [
        {
          code: "PRICE_MISMATCH",
          severity: "HIGH",
          field: "unit_price",
          expected: "12.50",
          actual: "13.20",
          delta: "0.70",
          message: "Prezzo unitario superiore all'ordine (+0,70 EUR/PZ; variazione riga +70,00 EUR)",
        },
      ],
    },
    {
      id: "L002",
      sku: "CAB500",
      description: "Cavo schermato multipolare",
      status: "DISCREPANCY",
      ordered: {
        quantity: "500",
        unit: "M",
        unit_price: "2.00",
        delivery_date: "2027-01-15",
      },
      confirmed: {
        quantity: "450",
        unit: "M",
        unit_price: "2.00",
        delivery_date: "2027-01-15",
      },
      anomalies: [
        {
          code: "QUANTITY_MISMATCH",
          severity: "HIGH",
          field: "quantity",
          expected: "500",
          actual: "450",
          delta: "-50",
          message: "Quantità confermata inferiore all'ordinato (-50 M non confermati)",
        },
      ],
    },
    {
      id: "L003",
      sku: "B42",
      description: "Guarnizione flangiata DN50",
      status: "MATCH",
      ordered: {
        quantity: "10",
        unit: "PZ",
        unit_price: "35.00",
        delivery_date: "2027-01-15",
      },
      confirmed: {
        quantity: "10",
        unit: "PZ",
        unit_price: "35.00",
        delivery_date: "2027-01-15",
      },
      anomalies: [],
    },
    {
      id: "L004",
      sku: "M300",
      description: "Motore elettrico trifase 4kW",
      status: "DISCREPANCY",
      ordered: {
        quantity: "2",
        unit: "PZ",
        unit_price: "450.00",
        delivery_date: "2027-01-15",
      },
      confirmed: {
        quantity: "2",
        unit: "PZ",
        unit_price: "450.00",
        delivery_date: "2027-01-24",
      },
      anomalies: [
        {
          code: "DELIVERY_DELAY",
          severity: "MEDIUM",
          field: "delivery_date",
          expected: "2027-01-15",
          actual: "2027-01-24",
          delta: "+9 giorni",
          message: "Consegna confermata in ritardo di 9 giorni rispetto alla data richiesta",
        },
      ],
    },
    {
      id: "L005",
      sku: "X7",
      description: "Sensore di pressione 0-10 bar",
      status: "DISCREPANCY",
      ordered: {
        quantity: "200",
        unit: "PZ",
        unit_price: "1.20",
        delivery_date: "2027-01-15",
      },
      confirmed: null,
      anomalies: [
        {
          code: "MISSING_LINE",
          severity: "CRITICAL",
          field: "line",
          expected: "200 PZ",
          actual: null,
          delta: "-200",
          message: "Riga presente nell'ordine d'acquisto ma assente nella conferma del fornitore",
        },
      ],
    },
  ],
  warnings: [],
};
