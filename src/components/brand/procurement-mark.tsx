import React from "react";
import { cn } from "@/lib/utils";

interface MarkProps {
  className?: string;
  size?: number;
}

/**
 * Revora mark: two document planes (order + confirmation) that converge on a
 * single reconciled edge — the "verified" corner is the accent.
 */
export function RevoraMark({ className, size = 28 }: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect width="32" height="32" rx="8" fill="var(--color-inverse)" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" stroke="white" strokeOpacity="0.08" />
      <path d="M9 8.5h8.5a4.5 4.5 0 0 1 0 9H9z" stroke="white" strokeWidth="2" strokeLinejoin="round" />
      <path d="M9 8.5v15" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M15.5 17.5l4.25 6"
        stroke="var(--color-brand-solid)"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <circle cx="23.25" cy="23.5" r="1.75" fill="var(--color-brand-solid)" />
    </svg>
  );
}

export function RevoraLogo({
  className,
  size = 26,
  showWordmark = true,
}: MarkProps & { showWordmark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <RevoraMark size={size} />
      {showWordmark ? (
        <span className="text-[15px] font-semibold tracking-[-0.03em] text-[var(--color-ink-primary)]">
          Revora
          <span className="ml-1 font-mono text-[11px] font-medium tracking-normal text-[var(--color-ink-muted)]">
            AI
          </span>
        </span>
      ) : null}
    </span>
  );
}

/** Kept for existing imports across marketing pages. */
export const ProcurementMark = RevoraMark;
