import React from "react";
import Link from "next/link";
import { Cpu, Download, MessageSquare, UserCheck } from "lucide-react";
import type { ActivityEvent } from "@/components/dashboard/use-dashboard-data";
import { Panel, PanelEmpty } from "@/components/dashboard/panel";
import { REVIEW_DECISION_META } from "@/components/dashboard/review-decision-tag";
import { formatDateTime } from "@/lib/presentation/formatters";
import { cn } from "@/lib/utils";

const KIND_META = {
  COMPARED: { icon: Cpu, verb: "Confronto eseguito" },
  REVIEWED: { icon: UserCheck, verb: "Revisione" },
  NOTE: { icon: MessageSquare, verb: "Nota aggiunta" },
  EXPORTED: { icon: Download, verb: "Report esportato" },
} as const;

export function ActivityTimeline({ events }: { events: ActivityEvent[] }) {
  return (
    <Panel id="activity" title="Attività di verifica" description="Traccia di audit delle ultime azioni">
      {events.length === 0 ? (
        <PanelEmpty title="Nessuna attività">Le azioni di confronto e revisione appariranno qui.</PanelEmpty>
      ) : (
        <ol className="relative px-4 py-4 sm:px-5">
          {events.map((e, i) => {
            const meta = KIND_META[e.kind];
            const Icon = meta.icon;
            const decision = e.decision ? REVIEW_DECISION_META[e.decision] : null;
            return (
              <li key={e.id} className="relative flex gap-3 pb-4 last:pb-0">
                {i < events.length - 1 ? (
                  <span className="absolute left-[13px] top-7 bottom-0 w-px bg-line-2" aria-hidden="true" />
                ) : null}
                <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-panel-2">
                  <Icon className="h-3.5 w-3.5 text-fg-2" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-[13px] leading-snug text-fg">
                    <span className="font-medium">{e.actor}</span>{" "}
                    <span className="text-fg-2">· {meta.verb}</span>
                    {decision ? (
                      <span className={cn("font-medium", decision.text)}> · {decision.label}</span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-fg-2">{e.detail}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-fg-3">
                    <Link
                      href={`/comparisons/${e.comparisonId}`}
                      className="inline-flex min-h-6 items-center font-mono text-fg-2 transition-colors hover:text-accent"
                    >
                      {e.label}
                    </Link>
                    <time dateTime={e.at} className="tabular-nums">
                      {formatDateTime(e.at)}
                    </time>
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}
