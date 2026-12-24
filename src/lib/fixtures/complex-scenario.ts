import type { ComparisonResponse } from "@/lib/types/api";

/**
 * Complex Demo Scenario — Requires operator verification.
 * Demonstrates: UNIT_MISMATCH, DISCOUNT_MISMATCH, AMBIGUOUS_SKU,
 * EXTRA_LINE (ordered: null), FIELD_REVIEW_REQUIRED, and price_exposure: null.
 * Synthetic data strictly labeled as "Dati dimostrativi".
 */
export const COMPLEX_DEMO_COMPARISON: ComparisonResponse = {
  comparison_id: "cmp_003",
  status: "REVIEW_REQUIRED",
  currency: "EUR",
  purchase_order_number: "PO-2026-003",
  confirmation_number: "CO-2026-003",
  supplier_name: "Componenti Industriali Demo S.p.A.",
  created_at: "2026-12-20T14:22:00Z",
  summary: {
    total_lines: 6,
    matched_lines: 1,
    discrepancy_lines: 2,
    review_lines: 3,
    price_exposure: null,
    processing_ms: 410,
  },
  lines: [
    {
      id: "L201",
      sku: "PN-400",
      description: "Raccordo pneumatico rapido 8mm",
      status: "REVIEW_REQUIRED",
      ordered: {
        quantity: "200",
        unit: "PZ",
        unit_price: "1.85",
        delivery_date: "2027-01-20",
      },
      confirmed: {
        quantity: "20",
        unit: "CF",
        unit_price: "18.50",
        delivery_date: "2027-01-20",
      },
      anomalies: [
        {
          code: "UNIT_MISMATCH",
          severity: "HIGH",
          field: "unit",
          expected: "PZ",
          actual: "CF",
          delta: null,
          message:
            "Unità di misura incompatibile (PZ vs CF): verificare il fattore di conversione confezione prima dell'approvazione",
        },
      ],
    },
    {
      id: "L202",
      sku: "ELE-90",
      description: "Contattore modulare 25A 230V",
      status: "DISCREPANCY",
      ordered: {
        quantity: "30",
        unit: "PZ",
        unit_price: "28.00",
        delivery_date: "2027-01-20",
        discount: "8%",
      },
      confirmed: {
        quantity: "30",
        unit: "PZ",
        unit_price: "28.00",
        delivery_date: "2027-01-20",
        discount: "3%",
      },
      anomalies: [
        {
          code: "DISCOUNT_MISMATCH",
          severity: "MEDIUM",
          field: "discount",
          expected: "8%",
          actual: "3%",
          delta: "-5%",
          message: "Sconto applicato inferiore alle condizioni d'ordine (3% invece di 8%)",
        },
      ],
    },
    {
      id: "L203",
      sku: "F-880",
      description: "Filtro linea aria compressa 5 micron",
      status: "REVIEW_REQUIRED",
      ordered: {
        quantity: "15",
        unit: "PZ",
        unit_price: "64.00",
        delivery_date: "2027-01-20",
      },
      confirmed: {
        quantity: "15",
        unit: "PZ",
        unit_price: "64.00",
        delivery_date: "2027-01-20",
      },
      anomalies: [
        {
          code: "AMBIGUOUS_SKU",
          severity: "MEDIUM",
          field: "sku",
          expected: "F-880",
          actual: "F-880/B",
          delta: null,
          message:
            "Codice articolo confermato (F-880/B) parzialmente difforme dal codice ordinato (F-880): verificare equivalenza tecnica",
        },
      ],
    },
    {
      id: "L204",
      sku: "SP-IMP",
      description: "Addebito imballo speciale e pallettizzazione",
      status: "DISCREPANCY",
      ordered: null,
      confirmed: {
        quantity: "1",
        unit: "PZ",
        unit_price: "45.00",
        delivery_date: "2027-01-20",
      },
      anomalies: [
        {
          code: "EXTRA_LINE",
          severity: "HIGH",
          field: "line",
          expected: null,
          actual: "1 PZ · 45,00 EUR",
          delta: "+45.00",
          message: "Voce aggiuntiva presente nella conferma ma non prevista nell'ordine di acquisto",
        },
      ],
    },
    {
      id: "L205",
      sku: "TR-12",
      description: "Trasduttore lineare corsa 300mm",
      status: "REVIEW_REQUIRED",
      ordered: {
        quantity: "4",
        unit: "PZ",
        unit_price: "195.00",
        delivery_date: "2027-01-22",
      },
      confirmed: {
        quantity: "4",
        unit: "PZ",
        unit_price: "195.00",
        delivery_date: null,
      },
      anomalies: [
        {
          code: "FIELD_REVIEW_REQUIRED",
          severity: "MEDIUM",
          field: "delivery_date",
          expected: "2027-01-22",
          actual: null,
          delta: null,
          message: "Data di consegna non rilevata in conferma (indicata come 'da confermare'): richiede verifica operatore",
        },
      ],
    },
    {
      id: "L206",
      sku: "PLC-24",
      description: "Alimentatore guida DIN 24VDC 5A",
      status: "MATCH",
      ordered: {
        quantity: "8",
        unit: "PZ",
        unit_price: "72.00",
        delivery_date: "2027-01-20",
      },
      confirmed: {
        quantity: "8",
        unit: "PZ",
        unit_price: "72.00",
        delivery_date: "2027-01-20",
      },
      anomalies: [],
    },
  ],
  warnings: [
    {
      code: "PRICE_EXPOSURE_UNAVAILABLE",
      severity: "INFO",
      message:
        "Esposizione economica totale non calcolata automaticamente a causa di unità di misura incompatibili (riga L201). Verifica manuale necessaria.",
    },
  ],
};
