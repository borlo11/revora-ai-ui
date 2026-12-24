import { DEMO_REVIEW_STATUS } from "@/lib/fixtures/demo-review-activity";
import type {
  ComparisonListStats,
  ComparisonStatus,
  ReviewDecision,
} from "@/lib/types/api";
import type { AppMode, ComparisonRecord } from "@/lib/types/domain";

/**
 * Shared operational review state & queue prioritization helpers.
 * Single source of truth across:
 * - Sidebar review badge (AppShell)
 * - Dashboard KPI ledger (ReconciliationLedger)
 * - Dashboard review queue (ReviewQueue)
 * - Operator review screen (/review)
 * - Comparisons archive (/comparisons)
 *
 * Strictly separates automatic comparison conformity (MATCH / DISCREPANCY / REVIEW_REQUIRED)
 * from human review sign-off (PENDING / NEEDS_INFO / DISPUTED / CONFIRMED).
 */

export interface ReviewDecisionBreakdown {
  open: number;
  pending: number;
  needsInfo: number;
  disputed: number;
  confirmed: number;
}

export function resolveReviewDecision(
  comparisonId: string,
  mode: AppMode,
  explicitDecision?: ReviewDecision | null
): ReviewDecision | null {
  if (explicitDecision) return explicitDecision;
  if (mode === "demo") {
    return DEMO_REVIEW_STATUS[comparisonId] ?? "PENDING";
  }
  return null;
}

/**
 * A comparison is considered open for operator review when:
 * - A human review decision is tracked (Demo / Pilot / RC 0.3.x server): decision !== "CONFIRMED"
 * - Legacy 0.2.x backend without review tracking (decision === null): automatic status !== "MATCH"
 */
export function isOpenForReview(item: {
  status: ComparisonStatus;
  review_status?: ReviewDecision | null;
}): boolean {
  if (item.review_status != null) {
    return item.review_status !== "CONFIRMED";
  }
  return item.status !== "MATCH";
}

/**
 * Computes exact open review counts from server SQLite statistics.
 * Matches backend storage._compute_stats() directly:
 * open = pending_review + needs_info + disputed_by_human.
 */
export function getReviewBreakdownFromServerStats(
  stats: ComparisonListStats
): ReviewDecisionBreakdown {
  const pending = stats.pending_review;
  const needsInfo = stats.needs_info;
  const disputed = stats.disputed_by_human;
  const confirmed = stats.confirmed_by_human;
  return {
    open: pending + needsInfo + disputed,
    pending,
    needsInfo,
    disputed,
    confirmed,
  };
}

/**
 * Computes exact open review counts from local records (Demo or local session cache).
 */
export function getReviewBreakdownLocal(
  records: ComparisonRecord[],
  mode: AppMode
): ReviewDecisionBreakdown {
  let pending = 0;
  let needsInfo = 0;
  let disputed = 0;
  let confirmed = 0;
  let openLegacy = 0;

  for (const rec of records) {
    const decision = resolveReviewDecision(rec.data.comparison_id, mode, null);
    if (decision === "CONFIRMED") {
      confirmed += 1;
    } else if (decision === "DISPUTED") {
      disputed += 1;
    } else if (decision === "NEEDS_INFO") {
      needsInfo += 1;
    } else if (decision === "PENDING") {
      pending += 1;
    } else if (rec.data.status !== "MATCH") {
      openLegacy += 1;
    }
  }

  return {
    open: pending + needsInfo + disputed + openLegacy,
    pending: pending + openLegacy,
    needsInfo,
    disputed,
    confirmed,
  };
}

export interface PrioritizableReviewItem {
  status: ComparisonStatus;
  review_status: ReviewDecision | null;
  discrepancy_lines: number;
  review_lines: number;
  price_exposure: string | null;
  createdAt: string | null;
}

const DECISION_URGENCY: Record<ReviewDecision, number> = {
  PENDING: 0,
  DISPUTED: 1,
  NEEDS_INFO: 2,
  CONFIRMED: 3,
};

const STATUS_URGENCY: Record<ComparisonStatus, number> = {
  ERROR: 0,
  DISCREPANCY: 1,
  REVIEW_REQUIRED: 2,
  MATCH: 3,
};

function exposureMagnitude(val: string | null): number {
  if (!val) return -1;
  const n = Number(val);
  return Number.isFinite(n) ? Math.abs(n) : -1;
}

/**
 * Operational queue ordering:
 * 1. Untriaged items (PENDING) first, then DISPUTED, then NEEDS_INFO, then CONFIRMED
 * 2. Automatic severity: ERROR -> DISCREPANCY -> REVIEW_REQUIRED -> MATCH
 * 3. Higher economic exposure magnitude first (with uncalculable review items weighted carefully)
 * 4. Higher flagged line count (discrepancy_lines + review_lines)
 * 5. Most recently processed document
 */
export function compareReviewPriority(
  a: PrioritizableReviewItem,
  b: PrioritizableReviewItem
): number {
  const decA = DECISION_URGENCY[a.review_status ?? "PENDING"];
  const decB = DECISION_URGENCY[b.review_status ?? "PENDING"];
  if (decA !== decB) return decA - decB;

  const stA = STATUS_URGENCY[a.status];
  const stB = STATUS_URGENCY[b.status];
  if (stA !== stB) return stA - stB;

  const expA = exposureMagnitude(a.price_exposure);
  const expB = exposureMagnitude(b.price_exposure);
  if (expA !== expB) return expB - expA;

  const flagA = a.discrepancy_lines + a.review_lines;
  const flagB = b.discrepancy_lines + b.review_lines;
  if (flagA !== flagB) return flagB - flagA;

  return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
}

/**
 * Formats an exact percentage number in Italian locale (comma decimal separator).
 */
export function formatItalianPercent(value: number, signed = true): string {
  const formatted = Math.abs(value).toFixed(1).replace(".", ",");
  if (!signed) return `${formatted}%`;
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${formatted}%`;
}
