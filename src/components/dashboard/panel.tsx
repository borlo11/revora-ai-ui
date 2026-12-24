import React from "react";
import { cn } from "@/lib/utils";

export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
  id,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  id?: string;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section
      aria-labelledby={headingId}
      className={cn("flex min-w-0 flex-col rounded-xl border border-line bg-panel shadow-hair", className)}
    >
      <header className="flex items-start justify-between gap-3 border-b border-line-2 px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <h2 id={headingId} className="text-sm font-semibold tracking-[-0.01em] text-fg">
            {title}
          </h2>
          {description ? <p className="mt-0.5 text-xs leading-relaxed text-fg-2">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>
      <div className={cn("flex-1", bodyClassName)}>{children}</div>
    </section>
  );
}

export function PanelEmpty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 px-6 py-10 text-center">
      <p className="text-sm font-medium text-fg">{title}</p>
      {children ? <p className="max-w-xs text-xs leading-relaxed text-fg-2">{children}</p> : null}
    </div>
  );
}
