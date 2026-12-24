import type { ComparisonResponse } from "@/lib/types/api";

/**
 * Clean Demo Scenario — 100% conforming supplier confirmation.
 * Synthetic data strictly labeled as "Dati dimostrativi".
 */
export const CLEAN_DEMO_COMPARISON: ComparisonResponse = {
  comparison_id: "cmp_002",
  status: "MATCH",
  currency: "EUR",
  purchase_order_number: "PO-2026-002",
  confirmation_number: "CO-2026-002",
  supplier_name: "Meccanica Nord Demo S.r.l.",
  created_at: "2026-12-21T16:40:00Z",
  summary: {
    total_lines: 4,
    matched_lines: 4,
    discrepancy_lines: 0,
    review_lines: 0,
    price_exposure: "0.00",
    processing_ms: 180,
  },
  lines: [
    {
      id: "L101",
      sku: "R210",
      description: "Cuscinetto radiale a sfere 6205-2RS",
      status: "MATCH",
      ordered: {
        quantity: "60",
        unit: "PZ",
        unit_price: "8.40",
        delivery_date: "2027-01-18",
      },
      confirmed: {
        quantity: "60",
        unit: "PZ",
        unit_price: "8.40",
        delivery_date: "2027-01-18",
      },
      anomalies: [],
    },
    {
      id: "L102",
      sku: "FLG-80",
      description: "Flangia acciaio inox AISI 316 DN80",
      status: "MATCH",
      ordered: {
        quantity: "12",
        unit: "PZ",
        unit_price: "42.00",
        delivery_date: "2027-01-18",
      },
      confirmed: {
        quantity: "12",
        unit: "PZ",
        unit_price: "42.00",
        delivery_date: "2027-01-18",
      },
      anomalies: [],
    },
    {
      id: "L103",
      sku: "VIT-M10",
      description: "Viteria esagonale M10x40 zincata (conf. 100)",
      status: "MATCH",
      ordered: {
        quantity: "25",
        unit: "CF",
        unit_price: "11.50",
        delivery_date: "2027-01-18",
      },
      confirmed: {
        quantity: "25",
        unit: "CF",
        unit_price: "11.50",
        delivery_date: "2027-01-18",
      },
      anomalies: [],
    },
    {
      id: "L104",
      sku: "GUA-16",
      description: "Kit O-Ring Viton alta temperatura",
      status: "MATCH",
      ordered: {
        quantity: "40",
        unit: "PZ",
        unit_price: "4.75",
        delivery_date: "2027-01-18",
      },
      confirmed: {
        quantity: "40",
        unit: "PZ",
        unit_price: "4.75",
        delivery_date: "2027-01-18",
      },
      anomalies: [],
    },
  ],
  warnings: [],
};
