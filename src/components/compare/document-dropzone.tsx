"use client";

import React, { useId, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/lib/presentation/formatters";
import { ALLOWED_EXTENSIONS, validateUploadFile } from "@/lib/schemas/api-schemas";
import type { AllowedUploadMeta } from "@/lib/types/domain";
import { cn } from "@/lib/utils";

interface DocumentDropzoneProps {
  roleLabel: string;
  subtitle: string;
  testId: string;
  fileMeta: AllowedUploadMeta | null;
  error: string | null;
  disabled?: boolean;
  onFileAccepted: (meta: AllowedUploadMeta) => void;
  onFileCleared: () => void;
  onValidationError: (message: string) => void;
}

export function DocumentDropzone({
  roleLabel,
  subtitle,
  testId,
  fileMeta,
  error,
  disabled = false,
  onFileAccepted,
  onFileCleared,
  onValidationError,
}: DocumentDropzoneProps) {
  const inputId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleCandidate = (file: File | undefined | null) => {
    if (!file) return;
    const result = validateUploadFile(file);
    if (!result.valid) {
      onValidationError(result.error);
      return;
    }
    onFileAccepted({
      file,
      name: file.name,
      sizeBytes: file.size,
      extension: result.extension,
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleCandidate(file);
    // Reset value so picking the same file again triggers onChange
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    handleCandidate(file);
  };

  const triggerFilePicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-semibold text-[var(--color-ink-primary)]">
          {roleLabel}
        </label>
        <span className="text-[11px] font-medium text-[var(--color-ink-secondary)]">
          CSV · XLSX · PDF · JSON (max 5 MiB)
        </span>
      </div>

      <input
        ref={inputRef}
        id={inputId}
        data-testid={`${testId}-input`}
        type="file"
        accept={ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(",")}
        onChange={handleInputChange}
        disabled={disabled}
        aria-describedby={error ? errorId : undefined}
        className="sr-only"
      />

      {fileMeta ? (
        <div
          data-testid={`${testId}-selected`}
          className={cn(
            "flex min-h-[196px] flex-col justify-between rounded-xl border bg-[var(--color-surface)] p-5 transition-colors",
            error
              ? "border-[var(--color-danger-border)]"
              : "border-[var(--color-success-border)]"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-bg)] text-[var(--color-success-fg)]">
                {fileMeta.extension === "csv" || fileMeta.extension === "xlsx" ? (
                  <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <FileText className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[var(--color-ink-primary)]">
                  {fileMeta.name}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink-secondary)] tabular-nums">
                  <Badge variant="neutral" className="uppercase font-mono text-[10px]">
                    {fileMeta.extension}
                  </Badge>
                  <span>{formatFileSize(fileMeta.sizeBytes)}</span>
                  <span className="inline-flex items-center gap-1 text-[var(--color-success-fg)] font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    File valido
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--color-border-subtle)] pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={triggerFilePicker}
              data-testid={`${testId}-replace`}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Sostituisci file
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={onFileCleared}
              data-testid={`${testId}-remove`}
              className="text-[var(--color-danger-fg)] hover:bg-[var(--color-danger-bg)] hover:text-[var(--color-danger-fg)]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Rimuovi
            </Button>
          </div>
        </div>
      ) : (
        <div
          data-testid={`${testId}-dropzone`}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex min-h-[196px] flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-6 text-center transition-colors",
            isDragging
              ? "border-[var(--color-brand)] bg-[var(--color-brand-soft)]/50"
              : error
                ? "border-[var(--color-danger)] bg-[var(--color-danger-bg)]/30"
                : "border-[var(--color-border-strong)] bg-[var(--color-surface)] hover:border-[var(--color-brand)]/60 hover:bg-[var(--color-canvas)]/50",
            disabled && "opacity-60 pointer-events-none"
          )}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border-default)] bg-[var(--color-canvas)] text-[var(--color-ink-secondary)]">
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-medium text-[var(--color-ink-primary)]">
            Trascina qui il documento o selezionalo dal computer
          </p>
          <p className="mt-1 max-w-xs text-xs text-[var(--color-ink-secondary)]">{subtitle}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={triggerFilePicker}
            disabled={disabled}
            className="mt-4"
          >
            Seleziona file
          </Button>
        </div>
      )}

      {error ? (
        <p
          id={errorId}
          role="alert"
          data-testid={`${testId}-error`}
          className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-danger-fg)]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
