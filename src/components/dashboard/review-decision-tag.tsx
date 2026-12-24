import React from "react";
import type { ReviewDecision } from "@/lib/types/api";
import { cn } from "@/lib/utils";

export const REVIEW_DECISION_META: Record<ReviewDecision, { label: string; dot: string; text: string }> = {
  PENDING: { label: "In attesa", dot: "bg-line-strong", text: "text-fg-2" },
  CONFIRMED: { label: "Approvato", dot: "bg-ok", text: "text-ok-fg" },
  DISPUTED: { label: "Contestato", dot: "bg-bad", text: "text-bad-fg" },
  NEEDS_INFO: { label: "Info richieste", dot: "bg-warn", text: "text-warn-fg" },
};

export function ReviewDecisionTag({ decision, className }: { decision: ReviewDecision; className?: string }) {
  const meta = REVIEW_DECISION_META[decision];
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium", meta.text, className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
