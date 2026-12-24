import React from "react";
import { cn } from "@/lib/utils";

interface ProcurementMarkProps {
  className?: string;
  size?: number;
}

/**
 * Original geometric mark for Procurement AI:
 * Two aligned document planes (Purchase Order + Supplier Confirmation)
 * joined by a precision verification axis.
 */
export function ProcurementMark({ className, size = 28 }: ProcurementMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect width="28" height="28" rx="7" fill="#111827" />
      <rect x="6" y="7" width="8.5" height="14" rx="1.75" stroke="#FFFFFF" strokeWidth="1.6" />
      <path d="M8.5 11H12" stroke="#93C5FD" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8.5 14.5H12" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8.5 18H11" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      <rect
        x="15.5"
        y="7"
        width="6.5"
        height="14"
        rx="1.75"
        fill="#2457E6"
        stroke="#60A5FA"
        strokeWidth="1.2"
      />
      <path
        d="M17.4 14.1L18.5 15.2L20.6 12.8"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
