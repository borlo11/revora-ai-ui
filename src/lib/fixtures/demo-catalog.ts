import type { ComparisonResponse, ExampleScenarioSummary } from "@/lib/types/api";
import type { ComparisonRecord, DemoSupplier } from "@/lib/types/domain";
import { CLEAN_DEMO_COMPARISON } from "./clean-scenario";
import { COMPLEX_DEMO_COMPARISON } from "./complex-scenario";
import { SHARED_STANDARD_COMPARISON } from "./shared-demo-scenario";

/**
 * Additional synthetic history comparisons to populate Dashboard, Comparisons, Suppliers, and Reports
 * in DEMO MODE. Strictly marked source: "demo" and presented with persistent "Dati dimostrativi" badges.
 */
const SYNTHETIC_HISTORY_4: ComparisonResponse = {
  comparison_id: "cmp_004",
  status: "DISCREPANCY",
  currency: "EUR",
  purchase_order_number: "PO-2026-004",
  confirmation_number: "CO-2026-004",
  supplier_name: "Fornitore Demo",
  created_at: "2026-12-18T11:05:00Z",
  summary: {
    total_lines: 4,
    matched_lines: 2,
    discrepancy_lines: 2,
    review_lines: 0,
    price_exposure: "145.00",
    processing_ms: 230,
  },
  lines: [
    {
      id: "L301",
      sku: "A120",
      description: "Valvola industriale",
      status: "DISCREPANCY",
      ordered: {
        quantity: "150",
        unit: "PZ",
        unit_price: "12.50",
        delivery_date: "2027-01-10",
      },
      confirmed: {
        quantity: "150",
        unit: "PZ",
        unit_price: "13.20",
        delivery_date: "2027-01-10",
      },
      anomalies: [
        {
          code: "PRICE_MISMATCH",
          severity: "HIGH",
          field: "unit_price",
          expected: "12.50",
          actual: "13.20",
          delta: "0.70",
          message: "Prezzo unitario superiore al listino d'ordine (+105,00 EUR su 150 PZ)",
        },
      ],
    },
    {
      id: "L302",
      sku: "V-55",
      description: "Attuatore pneumatico doppio effetto",
      status: "DISCREPANCY",
      ordered: {
        quantity: "20",
        unit: "PZ",
        unit_price: "48.00",
        delivery_date: "2027-01-10",
      },
      confirmed: {
        quantity: "20",
        unit: "PZ",
        unit_price: "50.00",
        delivery_date: "2027-01-14",
      },
      anomalies: [
        {
          code: "PRICE_MISMATCH",
          severity: "MEDIUM",
          field: "unit_price",
          expected: "48.00",
          actual: "50.00",
          delta: "2.00",
          message: "Prezzo unitario maggiorato (+40,00 EUR su 20 PZ)",
        },
        {
          code: "DELIVERY_DELAY",
          severity: "LOW",
          field: "delivery_date",
          expected: "2027-01-10",
          actual: "2027-01-14",
          delta: "+4 giorni",
          message: "Data consegna posticipata di 4 giorni",
        },
      ],
    },
    {
      id: "L303",
      sku: "B42",
      description: "Guarnizione flangiata DN50",
      status: "MATCH",
      ordered: {
        quantity: "20",
        unit: "PZ",
        unit_price: "35.00",
        delivery_date: "2027-01-10",
      },
      confirmed: {
        quantity: "20",
        unit: "PZ",
        unit_price: "35.00",
        delivery_date: "2027-01-10",
      },
      anomalies: [],
    },
    {
      id: "L304",
      sku: "R08",
      description: "Manometro glicerina 0-16 bar",
      status: "MATCH",
      ordered: {
        quantity: "12",
        unit: "PZ",
        unit_price: "19.50",
        delivery_date: "2027-01-10",
      },
      confirmed: {
        quantity: "12",
        unit: "PZ",
        unit_price: "19.50",
        delivery_date: "2027-01-10",
      },
      anomalies: [],
    },
  ],
  warnings: [],
};

const SYNTHETIC_HISTORY_5: ComparisonResponse = {
  comparison_id: "cmp_005",
  status: "MATCH",
  currency: "EUR",
  purchase_order_number: "PO-2026-005",
  confirmation_number: "CO-2026-005",
  supplier_name: "Elettrotecnica Emiliana Demo",
  created_at: "2026-12-17T08:45:00Z",
  summary: {
    total_lines: 3,
    matched_lines: 3,
    discrepancy_lines: 0,
    review_lines: 0,
    price_exposure: "0.00",
    processing_ms: 145,
  },
  lines: [
    {
      id: "L401",
      sku: "SW-04",
      description: "Interruttore magnetotermico 3P 32A",
      status: "MATCH",
      ordered: {
        quantity: "18",
        unit: "PZ",
        unit_price: "24.80",
        delivery_date: "2027-01-12",
      },
      confirmed: {
        quantity: "18",
        unit: "PZ",
        unit_price: "24.80",
        delivery_date: "2027-01-12",
      },
      anomalies: [],
    },
    {
      id: "L402",
      sku: "MOR-10",
      description: "Morsettiera passante 10mmq (conf. 50)",
      status: "MATCH",
      ordered: {
        quantity: "10",
        unit: "CF",
        unit_price: "31.00",
        delivery_date: "2027-01-12",
      },
      confirmed: {
        quantity: "10",
        unit: "CF",
        unit_price: "31.00",
        delivery_date: "2027-01-12",
      },
      anomalies: [],
    },
    {
      id: "L403",
      sku: "CAN-60",
      description: "Canalina cablaggio forata 60x60 (barra 2m)",
      status: "MATCH",
      ordered: {
        quantity: "40",
        unit: "PZ",
        unit_price: "6.20",
        delivery_date: "2027-01-12",
      },
      confirmed: {
        quantity: "40",
        unit: "PZ",
        unit_price: "6.20",
        delivery_date: "2027-01-12",
      },
      anomalies: [],
    },
  ],
  warnings: [],
};

const SYNTHETIC_HISTORY_6: ComparisonResponse = {
  comparison_id: "cmp_006",
  status: "DISCREPANCY",
  currency: "EUR",
  purchase_order_number: "PO-2026-006",
  confirmation_number: "CO-2026-006",
  supplier_name: "Logistica & Imballi Demo S.r.l.",
  created_at: "2026-12-15T15:30:00Z",
  summary: {
    total_lines: 3,
    matched_lines: 1,
    discrepancy_lines: 2,
    review_lines: 0,
    price_exposure: "36.00",
    processing_ms: 195,
  },
  lines: [
    {
      id: "L501",
      sku: "PLT-EPAL",
      description: "Bancale EPAL 120x80 trattato HT",
      status: "DISCREPANCY",
      ordered: {
        quantity: "60",
        unit: "PZ",
        unit_price: "14.20",
        delivery_date: "2027-01-08",
      },
      confirmed: {
        quantity: "60",
        unit: "PZ",
        unit_price: "14.80",
        delivery_date: "2027-01-08",
      },
      anomalies: [
        {
          code: "PRICE_MISMATCH",
          severity: "MEDIUM",
          field: "unit_price",
          expected: "14.20",
          actual: "14.80",
          delta: "0.60",
          message: "Prezzo unitario superiore all'ordine (+36,00 EUR complessivi)",
        },
      ],
    },
    {
      id: "L502",
      sku: "FLM-23",
      description: "Film estensibile manuale 23 micron",
      status: "DISCREPANCY",
      ordered: {
        quantity: "120",
        unit: "PZ",
        unit_price: "5.50",
        delivery_date: "2027-01-08",
      },
      confirmed: {
        quantity: "100",
        unit: "PZ",
        unit_price: "5.50",
        delivery_date: "2027-01-13",
      },
      anomalies: [
        {
          code: "QUANTITY_MISMATCH",
          severity: "MEDIUM",
          field: "quantity",
          expected: "120",
          actual: "100",
          delta: "-20",
          message: "Quantità confermata ridotta di 20 PZ",
        },
        {
          code: "DELIVERY_DELAY",
          severity: "LOW",
          field: "delivery_date",
          expected: "2027-01-08",
          actual: "2027-01-13",
          delta: "+5 giorni",
          message: "Consegna posticipata di 5 giorni",
        },
      ],
    },
    {
      id: "L503",
      sku: "REG-15",
      description: "Reggia polipropilene 15mm bobina 2000m",
      status: "MATCH",
      ordered: {
        quantity: "15",
        unit: "PZ",
        unit_price: "18.00",
        delivery_date: "2027-01-08",
      },
      confirmed: {
        quantity: "15",
        unit: "PZ",
        unit_price: "18.00",
        delivery_date: "2027-01-08",
      },
      anomalies: [],
    },
  ],
  warnings: [],
};

export const DEMO_EXAMPLES: ExampleScenarioSummary[] = [
  {
    id: "standard",
    name: "Conferma con anomalie",
    description:
      "Scenario condiviso PO-2026-001: aumento prezzo (A120), quantità ridotta (CAB500), ritardo consegna (M300) e riga mancante (X7).",
  },
  {
    id: "clean",
    name: "Conferma conforme",
    description:
      "Scenario PO-2026-002: tutte le 4 righe corrispondono per prezzo, quantità, unità di misura e data di consegna.",
  },
  {
    id: "complex",
    name: "Conferma da verificare",
    description:
      "Scenario PO-2026-003: unità di misura incompatibile, sconto variato, codice articolo ambiguo, riga aggiuntiva e data mancante.",
  },
];

export const DEMO_EXAMPLE_MAP: Record<string, ComparisonResponse> = {
  standard: SHARED_STANDARD_COMPARISON,
  clean: CLEAN_DEMO_COMPARISON,
  complex: COMPLEX_DEMO_COMPARISON,
};

export const DEMO_COMPARISONS: ComparisonRecord[] = [
  {
    data: SHARED_STANDARD_COMPARISON,
    source: "demo",
    createdAt: "2026-12-22T09:15:00Z",
    scenarioId: "standard",
    notes: "Scenario dimostrativo condiviso (PO-2026-001 / CO-2026-001).",
  },
  {
    data: CLEAN_DEMO_COMPARISON,
    source: "demo",
    createdAt: "2026-12-21T16:40:00Z",
    scenarioId: "clean",
    notes: "Scenario dimostrativo conferma conforme.",
  },
  {
    data: COMPLEX_DEMO_COMPARISON,
    source: "demo",
    createdAt: "2026-12-20T14:22:00Z",
    scenarioId: "complex",
    notes: "Scenario dimostrativo complesso con campi da verificare.",
  },
  {
    data: SYNTHETIC_HISTORY_4,
    source: "demo",
    createdAt: "2026-12-18T11:05:00Z",
    scenarioId: "synthetic_history",
    notes: "Storico dimostrativo sintetico.",
  },
  {
    data: SYNTHETIC_HISTORY_5,
    source: "demo",
    createdAt: "2026-12-17T08:45:00Z",
    scenarioId: "synthetic_history",
    notes: "Storico dimostrativo sintetico.",
  },
  {
    data: SYNTHETIC_HISTORY_6,
    source: "demo",
    createdAt: "2026-12-15T15:30:00Z",
    scenarioId: "synthetic_history",
    notes: "Storico dimostrativo sintetico.",
  },
];

export const DEMO_SUPPLIERS: DemoSupplier[] = [
  {
    id: "sup_demo_01",
    name: "Fornitore Demo",
    vatCode: "IT00000000101 (Demo)",
    category: "Valvolame e automazione",
    city: "Brescia",
    comparisonsCount: 2,
    anomalyComparisonsCount: 2,
    reviewComparisonsCount: 0,
    totalPriceExposure: "215.00",
    currency: "EUR",
    mostFrequentAnomaly: "PRICE_MISMATCH",
    lastComparisonId: "cmp_001",
    lastStatus: "DISCREPANCY",
    lastDocumentDate: "2026-12-22",
  },
  {
    id: "sup_demo_02",
    name: "Componenti Industriali Demo S.p.A.",
    vatCode: "IT00000000202 (Demo)",
    category: "Componentistica pneumatica ed elettrica",
    city: "Bergamo",
    comparisonsCount: 1,
    anomalyComparisonsCount: 0,
    reviewComparisonsCount: 1,
    totalPriceExposure: "0.00",
    currency: "EUR",
    mostFrequentAnomaly: "UNIT_MISMATCH",
    lastComparisonId: "cmp_003",
    lastStatus: "REVIEW_REQUIRED",
    lastDocumentDate: "2026-12-20",
  },
  {
    id: "sup_demo_03",
    name: "Logistica & Imballi Demo S.r.l.",
    vatCode: "IT00000000303 (Demo)",
    category: "Imballaggi industriali",
    city: "Verona",
    comparisonsCount: 1,
    anomalyComparisonsCount: 1,
    reviewComparisonsCount: 0,
    totalPriceExposure: "36.00",
    currency: "EUR",
    mostFrequentAnomaly: "PRICE_MISMATCH",
    lastComparisonId: "cmp_006",
    lastStatus: "DISCREPANCY",
    lastDocumentDate: "2026-12-15",
  },
  {
    id: "sup_demo_04",
    name: "Meccanica Nord Demo S.r.l.",
    vatCode: "IT00000000404 (Demo)",
    category: "Lavorazioni meccaniche e viteria",
    city: "Vicenza",
    comparisonsCount: 1,
    anomalyComparisonsCount: 0,
    reviewComparisonsCount: 0,
    totalPriceExposure: "0.00",
    currency: "EUR",
    mostFrequentAnomaly: null,
    lastComparisonId: "cmp_002",
    lastStatus: "MATCH",
    lastDocumentDate: "2026-12-21",
  },
  {
    id: "sup_demo_05",
    name: "Elettrotecnica Emiliana Demo",
    vatCode: "IT00000000505 (Demo)",
    category: "Quadristica e cablaggio",
    city: "Modena",
    comparisonsCount: 1,
    anomalyComparisonsCount: 0,
    reviewComparisonsCount: 0,
    totalPriceExposure: "0.00",
    currency: "EUR",
    mostFrequentAnomaly: null,
    lastComparisonId: "cmp_005",
    lastStatus: "MATCH",
    lastDocumentDate: "2026-12-17",
  },
];

export function getDemoComparisonById(id: string): ComparisonRecord | undefined {
  return DEMO_COMPARISONS.find((item) => item.data.comparison_id === id);
}
