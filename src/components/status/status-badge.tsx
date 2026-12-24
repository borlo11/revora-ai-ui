import React from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Info,
  ShieldAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  DOCUMENT_STATUS_LABELS,
  getAnomalyLabel,
  SEVERITY_LABELS,
  STATUS_LABELS,
} from "@/lib/presentation/formatters";
import type { AnomalySeverity, ComparisonStatus, KnownAnomalyCode } from "@/lib/types/api";
import { cn } from "@/lib/utils";

/**
 * Status badge combining icon + explicit label + accessible color contrast.
 * Never relies on color alone.
 */
export function StatusBadge({
  status,
  scope = "line",
  className,
}: {
  status: ComparisonStatus;
  scope?: "line" | "document";
  className?: string;
}) {
  const label = scope === "document" ? DOCUMENT_STATUS_LABELS[status] : STATUS_LABELS[status];

  switch (status) {
    case "MATCH":
      return (
        <Badge variant="success" className={className}>
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "DISCREPANCY":
      return (
        <Badge variant="danger" className={className}>
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "REVIEW_REQUIRED":
      return (
        <Badge variant="warning" className={className}>
          <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "ERROR":
      return (
        <Badge variant="danger" className={className}>
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
  }
}

export function SeverityBadge({
  severity,
  className,
}: {
  severity: AnomalySeverity;
  className?: string;
}) {
  const label = SEVERITY_LABELS[severity];
  switch (severity) {
    case "CRITICAL":
      return (
        <Badge variant="danger" className={cn("font-semibold", className)}>
          <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "HIGH":
      return (
        <Badge variant="danger" className={className}>
          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "MEDIUM":
      return (
        <Badge variant="warning" className={className}>
          <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "LOW":
      return (
        <Badge variant="info" className={className}>
          <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "INFO":
    default:
      return (
        <Badge variant="neutral" className={className}>
          <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
  }
}

export function AnomalyCodeTag({
  code,
  className,
}: {
  code: KnownAnomalyCode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border border-[var(--color-border-default)] bg-[var(--color-surface)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-ink-primary)]",
        className
      )}
    >
      {getAnomalyLabel(code)}
    </span>
  );
}
