import type { ReviewDecision } from "@/lib/types/api";

/**
 * Synthetic operator review trail for DEMO MODE only.
 * Shown with "Dati dimostrativi" labelling; never mixed with live/pilot data.
 */
export interface DemoReviewEvent {
  id: string;
  comparisonId: string;
  at: string;
  actor: string;
  kind: "COMPARED" | "REVIEWED" | "NOTE" | "EXPORTED";
  decision?: ReviewDecision;
  detail: string;
}

export const DEMO_REVIEW_STATUS: Record<string, ReviewDecision> = {
  cmp_001: "PENDING",
  cmp_002: "CONFIRMED",
  cmp_003: "NEEDS_INFO",
  cmp_004: "DISPUTED",
  cmp_005: "CONFIRMED",
  cmp_006: "PENDING",
};

export const DEMO_REVIEW_EVENTS: DemoReviewEvent[] = [
  {
    id: "ev_09",
    comparisonId: "cmp_001",
    at: "2026-12-22T09:15:00Z",
    actor: "Sistema",
    kind: "COMPARED",
    detail: "4 anomalie rilevate su 5 righe, esposizione prezzo calcolata.",
  },
  {
    id: "ev_08",
    comparisonId: "cmp_002",
    at: "2026-12-21T17:02:00Z",
    actor: "M. Rossi",
    kind: "REVIEWED",
    decision: "CONFIRMED",
    detail: "Conferma conforme approvata senza note.",
  },
  {
    id: "ev_07",
    comparisonId: "cmp_002",
    at: "2026-12-21T16:40:00Z",
    actor: "Sistema",
    kind: "COMPARED",
    detail: "Tutte le righe corrispondono.",
  },
  {
    id: "ev_06",
    comparisonId: "cmp_003",
    at: "2026-12-20T15:10:00Z",
    actor: "L. Bianchi",
    kind: "REVIEWED",
    decision: "NEEDS_INFO",
    detail: "Richiesto chiarimento al fornitore su unità di misura e codice ambiguo.",
  },
  {
    id: "ev_05",
    comparisonId: "cmp_004",
    at: "2026-12-18T14:30:00Z",
    actor: "M. Rossi",
    kind: "REVIEWED",
    decision: "DISPUTED",
    detail: "Contestato aumento prezzo A120 e V-55 rispetto al listino d'ordine.",
  },
  {
    id: "ev_04",
    comparisonId: "cmp_004",
    at: "2026-12-18T14:41:00Z",
    actor: "M. Rossi",
    kind: "EXPORTED",
    detail: "Report differenze esportato in CSV per il fornitore.",
  },
  {
    id: "ev_03",
    comparisonId: "cmp_005",
    at: "2026-12-17T09:20:00Z",
    actor: "L. Bianchi",
    kind: "REVIEWED",
    decision: "CONFIRMED",
    detail: "Conferma approvata.",
  },
  {
    id: "ev_02",
    comparisonId: "cmp_006",
    at: "2026-12-15T15:30:00Z",
    actor: "Sistema",
    kind: "COMPARED",
    detail: "2 righe con differenze di prezzo, quantità e consegna.",
  },
  {
    id: "ev_01",
    comparisonId: "cmp_006",
    at: "2026-12-16T08:05:00Z",
    actor: "L. Bianchi",
    kind: "NOTE",
    detail: "In attesa di nuova conferma dal fornitore per il film estensibile.",
  },
];
