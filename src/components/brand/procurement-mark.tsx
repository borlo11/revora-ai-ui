import React from "react";
import { cn } from "@/lib/utils";

interface MarkProps {
  className?: string;
  size?: number;
}

/**
 * Revora AI geometric mark:
 * Two reconciled document vectors converging into an architectural "R" spine
 * with a high-contrast verification diagonal and precision anchor node.
 * Theme-adaptive container preserves crisp edge contrast in both light and dark modes.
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
      {/* Container plate: obsidian in light mode, elevated indigo-slate in dark mode */}
      <rect
        width="32"
        height="32"
        rx="8"
        className="fill-[#14141b] dark:fill-[#1d1c2e]"
      />
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="7.25"
        className="stroke-white/10 dark:stroke-[#4a468c]"
        strokeWidth="1.25"
      />
      {/* Left comparison spine (Order document plane) */}
      <path
        d="M9.5 8.75V23.25"
        stroke="#FFFFFF"
        strokeWidth="2.15"
        strokeLinecap="round"
      />
      {/* Converging confirmation loop */}
      <path
        d="M9.5 8.75H17.25C19.8734 8.75 22 10.7647 22 13.25C22 15.7353 19.8734 17.75 17.25 17.75H12.25"
        stroke="#FFFFFF"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Reconciled verification leg (high-contrast luminous indigo accent) */}
      <path
        d="M15.75 17.75L20.5 23.25"
        className="stroke-[#7c77ff] dark:stroke-[#9e9aff]"
        strokeWidth="2.35"
        strokeLinecap="round"
      />
      {/* Precision verified anchor dot */}
      <circle
        cx="23.5"
        cy="23.25"
        r="1.85"
        className="fill-[#34d399]"
      />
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
        <span className="inline-flex items-baseline gap-1.5">
          <span className="text-[15px] font-semibold tracking-[-0.03em] text-[var(--color-ink-primary)]">
            Revora
          </span>
          <span className="rounded border border-[var(--color-border-default)] bg-[var(--color-surface-subtle)] px-1 py-px font-mono text-[10px] font-semibold leading-tight tracking-[0.02em] text-[var(--color-ink-secondary)]">
            AI
          </span>
        </span>
      ) : null}
    </span>
  );
}

/** Kept for backwards-compatible imports across marketing pages. */
export const ProcurementMark = RevoraMark;
