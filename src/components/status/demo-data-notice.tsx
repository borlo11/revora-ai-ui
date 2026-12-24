import React from "react";
import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

export function DemoDataPill({ className }: { className?: string }) {
  return (
    <span
      data-testid="demo-data-pill"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-warning-fg)] whitespace-nowrap",
        className
      )}
    >
      <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Dati dimostrativi</span>
    </span>
  );
}

export function DemoDataNotice({
  className,
  detail,
}: {
  className?: string;
  detail?: string;
}) {
  return (
    <div
      role="status"
      data-testid="demo-data-banner"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] px-4 py-2.5 text-xs text-[var(--color-warning-fg)]",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          <strong className="font-semibold">Dati dimostrativi</strong> —{" "}
          {detail ??
            "I documenti, i fornitori e i numeri visualizzati in Modalità Demo sono scenari sintetici a scopo illustrativo, non dati aziendali reali."}
        </span>
      </div>
    </div>
  );
}
