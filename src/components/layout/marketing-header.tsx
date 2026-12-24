"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";
import { RevoraLogo } from "@/components/brand/procurement-mark";
import { useTheme } from "@/components/theme/theme-provider";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "/#come-funziona", label: "Come funziona" },
  { href: "/#anomalie", label: "Anomalie" },
  { href: "/#dimostrazione", label: "Dimostrazione" },
  { href: "/#calcolatore", label: "Calcolatore" },
  { href: "/#prezzi", label: "Prezzi" },
  { href: "/#faq", label: "FAQ" },
];

function MarketingThemeToggle({ testId }: { testId: string }) {
  const { resolved, toggle } = useTheme();
  const label = resolved === "dark" ? "Attiva tema chiaro" : "Attiva tema scuro";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      data-testid={testId}
      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--color-border-default)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink-primary)]"
    >
      <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
      <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
    </button>
  );
}

export function MarketingHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border-default)] bg-[var(--color-surface)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-8 items-center gap-2.5 text-[var(--color-ink-primary)] focus-visible:rounded-md"
        >
          <RevoraLogo size={28} />
          <span className="hidden rounded-md border border-[var(--color-border-default)] bg-[var(--color-canvas)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-ink-secondary)] sm:inline-block">
            Demo locale
          </span>
        </Link>

        <nav aria-label="Navigazione principale" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-8 items-center rounded-md px-2.5 py-1.5 text-sm font-medium text-[var(--color-ink-secondary)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink-primary)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          <MarketingThemeToggle testId="marketing-theme-toggle" />
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard">Dashboard</Link>
          </Button>
          <Button variant="primary" size="sm" asChild>
            <Link href="/demo">
              Prova la demo
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="flex items-center gap-2 sm:hidden">
          <MarketingThemeToggle testId="marketing-theme-toggle-mobile" />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Chiudi menu" : "Apri menu"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border-default)] bg-[var(--color-surface)] text-[var(--color-ink-primary)]"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[var(--color-border-default)] bg-[var(--color-surface)] px-4 py-4 sm:hidden">
          <nav aria-label="Navigazione mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-10 items-center rounded-lg px-3 py-2 text-sm font-medium text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink-primary)]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[var(--color-border-subtle)] pt-3">
              <Button variant="outline" size="md" asChild>
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                  Dashboard
                </Link>
              </Button>
              <Button variant="primary" size="md" asChild>
                <Link href="/demo" onClick={() => setMobileOpen(false)}>
                  Prova la demo
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
