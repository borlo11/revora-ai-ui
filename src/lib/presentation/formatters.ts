import type { AnomalySeverity, ComparisonStatus, KnownAnomalyCode } from "@/lib/types/api";

/**
 * Formats a decimal string from the backend for Italian UI display
 * WITHOUT converting to floating-point Number, ensuring exact decimal digits
 * returned by the backend are never altered or rounded.
 */
export function formatExactDecimal(value: string | null | undefined): string {
  if (value === null || value === undefined || value.trim() === "") {
    return "—";
  }

  const trimmed = value.trim();
  const match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(trimmed);
  if (!match) {
    return trimmed;
  }

  const sign = match[1] ?? "";
  const intPart = match[2] ?? "0";
  const decPart = match[3];
  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return decPart !== undefined ? `${sign}${groupedInt},${decPart}` : `${sign}${groupedInt}`;
}

export function formatExactMoney(
  value: string | null | undefined,
  currency: string | null | undefined = "EUR"
): string {
  if (value === null || value === undefined || value.trim() === "") {
    return "Non calcolabile";
  }
  const formatted = formatExactDecimal(value);
  if (currency === null || currency.trim() === "") {
    return `${formatted} (valuta ND)`;
  }
  const code = currency.trim().toUpperCase();
  const symbol = code === "EUR" ? "€" : code;
  return `${formatted} ${symbol}`;
}

export function formatDaysDelta(delta: string | null | undefined): string {
  if (!delta) return "—";
  const trimmed = delta.trim();
  if (/^-?\d+$/.test(trimmed)) {
    const n = Number(trimmed);
    const sign = n > 0 ? "+" : "";
    return `${sign}${n} ${Math.abs(n) === 1 ? "giorno" : "giorni"}`;
  }
  return trimmed;
}

export function formatDiscountPercent(value: string | null | undefined): string {
  if (value === null || value === undefined || value.trim() === "") {
    return "—";
  }
  const trimmed = value.trim();
  if (trimmed.endsWith("%")) return trimmed;
  return `${formatExactDecimal(trimmed)}%`;
}

/**
 * Exact string-based decimal addition for aggregating multiple comparison price_exposure
 * strings without IEEE-754 floating-point drift.
 */
export function sumDecimalStrings(values: (string | null | undefined)[]): string {
  let totalCents = BigInt(0);
  for (const val of values) {
    if (!val) continue;
    const cleaned = val.trim();
    const match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(cleaned);
    if (!match) continue;
    const sign = match[1] === "-" ? BigInt(-1) : BigInt(1);
    const intPart = BigInt(match[2] ?? "0");
    const fracRaw = (match[3] ?? "").padEnd(2, "0").slice(0, 2);
    const fracPart = BigInt(fracRaw || "0");
    totalCents += sign * (intPart * BigInt(100) + fracPart);
  }

  const negative = totalCents < BigInt(0);
  const abs = negative ? -totalCents : totalCents;
  const euros = abs / BigInt(100);
  const cents = (abs % BigInt(100)).toString().padStart(2, "0");
  return `${negative ? "-" : ""}${euros.toString()}.${cents}`;
}

/**
 * Safely aggregates exposures only when currencies match a single known currency.
 * Returns null if mixed or unknown currencies exist, avoiding misleading totals.
 */
export function aggregateCurrencyExposures(
  items: { currency: string | null | undefined; exposure: string | null | undefined }[]
): { amount: string | null; currency: string | null; mixed: boolean; excludedNullCount: number } {
  const knownCurrencies = new Set<string>();
  const numericValues: string[] = [];
  let excludedNullCount = 0;

  for (const item of items) {
    if (item.exposure === null || item.exposure === undefined || item.exposure.trim() === "") {
      excludedNullCount += 1;
      continue;
    }
    if (!item.currency || item.currency.trim() === "") {
      return { amount: null, currency: null, mixed: true, excludedNullCount };
    }
    knownCurrencies.add(item.currency.trim().toUpperCase());
    numericValues.push(item.exposure);
  }

  if (knownCurrencies.size > 1) {
    return { amount: null, currency: null, mixed: true, excludedNullCount };
  }
  const singleCurrency = knownCurrencies.size === 1 ? Array.from(knownCurrencies)[0]! : "EUR";
  if (numericValues.length === 0) {
    return {
      amount: excludedNullCount > 0 ? null : "0.00",
      currency: singleCurrency,
      mixed: false,
      excludedNullCount,
    };
  }
  return {
    amount: sumDecimalStrings(numericValues),
    currency: singleCurrency,
    mixed: false,
    excludedNullCount,
  };
}

export function sanitizeDownloadFilename(raw: string, fallback: string): string {
  const cleaned = raw
    .replace(/[\r\n"<>:"/\\|?*\x00-\x1f]/g, "_")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^[._]+|[._]+$/g, "")
    .slice(0, 120);
  if (!cleaned) return fallback;
  return cleaned.toLowerCase().endsWith(".xlsx") ? cleaned : `${cleaned}.xlsx`;
}

export function parseContentDispositionFilename(
  headerValue: string | null | undefined,
  fallback: string
): string {
  if (!headerValue) return sanitizeDownloadFilename(fallback, "confronto.xlsx");
  const utf8Match = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(headerValue);
  if (utf8Match?.[1]) {
    try {
      return sanitizeDownloadFilename(decodeURIComponent(utf8Match[1].trim()), fallback);
    } catch {
      return sanitizeDownloadFilename(utf8Match[1].trim(), fallback);
    }
  }
  const plainMatch = /filename\s*=\s*"?([^";]+)"?/i.exec(headerValue);
  if (plainMatch?.[1]) {
    return sanitizeDownloadFilename(plainMatch[1].trim(), fallback);
  }
  return sanitizeDownloadFilename(fallback, "confronto.xlsx");
}

export function formatIsoDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!match) return dateStr;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace(".", ",")} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2).replace(".", ",")} MB`;
}

export const STATUS_LABELS: Record<ComparisonStatus, string> = {
  MATCH: "Conforme",
  DISCREPANCY: "Anomalia",
  REVIEW_REQUIRED: "Da verificare",
  ERROR: "Errore",
};

export const DOCUMENT_STATUS_LABELS: Record<ComparisonStatus, string> = {
  MATCH: "Conforme",
  DISCREPANCY: "Con anomalie",
  REVIEW_REQUIRED: "Da verificare",
  ERROR: "Errore elaborazione",
};

export const SEVERITY_LABELS: Record<AnomalySeverity, string> = {
  INFO: "Informativa",
  LOW: "Bassa",
  MEDIUM: "Media",
  HIGH: "Alta",
  CRITICAL: "Critica",
};

export const ANOMALY_CODE_LABELS: Record<string, string> = {
  PRICE_MISMATCH: "Prezzo differente",
  QUANTITY_MISMATCH: "Quantità errata",
  DELIVERY_DELAY: "Consegna ritardata",
  DELIVERY_EARLY: "Consegna anticipata",
  MISSING_LINE: "Riga mancante",
  EXTRA_LINE: "Articolo aggiuntivo",
  DISCOUNT_MISMATCH: "Sconto differente",
  PRICE_BASIS_UNKNOWN: "Base prezzo incerta",
  UNIT_MISMATCH: "Unità da verificare",
  EXTRACTION_UNCERTAIN: "Estrazione incerta",
  AMBIGUOUS_REFERENCE: "Riferimento ambiguo",
  PARTIAL_ORDER: "Ordine parziale",
  UNRESOLVED_EVIDENCE: "Confronto incompleto",
  SKU_MISMATCH: "Codice articolo diverso",
  AMBIGUOUS_SKU: "Codice articolo ambiguo",
  AMBIGUOUS_MATCH: "Associazione ambigua",
  AMBIGUOUS_DATE: "Data ambigua",
  DUPLICATE_LINE: "Riga duplicata",
  SPLIT_LINE: "Conferma frazionata",
  MISSING_FIELD: "Campo mancante",
  CURRENCY_MISMATCH: "Valuta diversa",
  SUPPLIER_MISMATCH: "Fornitore diverso",
  ORDER_REFERENCE_MISMATCH: "Riferimento ordine errato",
  DOCUMENT_TYPE_MISMATCH: "Tipo documento incompatibile",
  REVISION_MISMATCH: "Revisione diversa",
  PAYMENT_TERMS_MISMATCH: "Termini di pagamento diversi",
  DELIVERY_TERMS_MISMATCH: "Termini di consegna diversi",
  FIELD_REVIEW_REQUIRED: "Campo da verificare",
  PDF_TOTAL_MISMATCH: "Totale PDF incoerente",
  PDF_TOTAL_UNREADABLE: "Totale PDF non leggibile",
  TOTAL_MISMATCH: "Totale netto PDF incoerente",
  TOTAL_UNVERIFIABLE: "Totale netto PDF non verificabile",
  UNALLOCATED_DISCOUNT: "Sconto documento da ripartire",
};

export function getAnomalyLabel(code: KnownAnomalyCode): string {
  return ANOMALY_CODE_LABELS[code] ?? code.replace(/_/g, " ");
}

export const FIELD_LABELS: Record<string, string> = {
  unit_price: "Prezzo unitario",
  net_unit_price: "Prezzo netto unitario",
  quantity: "Quantità",
  delivery_date: "Data di consegna",
  document_date: "Data documento",
  document_number: "Numero documento",
  document_type: "Tipo documento",
  purchase_order_reference: "Riferimento ordine",
  currency: "Valuta",
  supplier_id: "ID fornitore",
  supplier_name: "Fornitore",
  supplier_sku: "Codice fornitore",
  revision: "Revisione",
  payment_terms: "Termini di pagamento",
  delivery_terms: "Termini di consegna",
  unit: "Unità di misura",
  discount: "Sconto",
  discount_percent: "Sconto %",
  sku: "Codice articolo",
  line: "Presenza riga",
  line_id: "ID riga",
  order_line_reference: "Riferimento riga ordine",
  net_total: "Totale netto documento",
};

export function getFieldLabel(field: string): string {
  return FIELD_LABELS[field] ?? field;
}

export const MATCH_METHOD_LABELS: Record<string, string> = {
  order_line_reference: "Riferimento riga ordine",
  sku: "SKU esatto",
  mapping: "Alias autorizzato",
  normalized: "SKU normalizzato",
};

export const REVIEW_STATUS_LABELS: Record<string, string> = {
  PENDING: "In attesa di revisione",
  CONFIRMED: "Confermato da operatore",
  DISPUTED: "Contestato al fornitore",
  NEEDS_INFO: "Richiesti chiarimenti",
};

/**
 * Neutralize spreadsheet formula injection prefixes (=, +, -, @, tab, CR) before writing CSV cells.
 */
export function csvSafeCell(raw: string | number | null | undefined): string {
  const str = raw === null || raw === undefined ? "" : String(raw);
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r;]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}
