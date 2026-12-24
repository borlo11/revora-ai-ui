"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface AnomalyBreakdownDatum {
  code: string;
  label: string;
  count: number;
  tone: "danger" | "warning" | "brand";
}

const TONE_VARS: Record<AnomalyBreakdownDatum["tone"], string> = {
  danger: "var(--color-chart-danger)",
  warning: "var(--color-chart-warning)",
  brand: "var(--color-chart-brand)",
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value?: number;
    payload?: AnomalyBreakdownDatum;
  }>;
  total: number;
}

function ChartTooltip({ active, payload, total }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const entry = payload[0]?.payload;
  const count = payload[0]?.value ?? 0;
  if (!entry) return null;
  const share = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div className="rounded-lg border border-[var(--color-chart-tooltip-border)] bg-[var(--color-chart-tooltip-bg)] px-3 py-2 text-xs text-fg shadow-elev">
      <div className="flex items-center gap-2">
        <span
          className="h-2 w-2 shrink-0 rounded-[3px]"
          style={{ backgroundColor: TONE_VARS[entry.tone] }}
          aria-hidden="true"
        />
        <span className="font-semibold text-fg">{entry.label}</span>
      </div>
      <div className="mt-1.5 flex items-baseline justify-between gap-4 font-mono tabular-nums">
        <span className="text-[11px] text-fg-3">{entry.code}</span>
        <span className="font-semibold text-fg">
          {count} {count === 1 ? "occorrenza" : "occorrenze"}{" "}
          <span className="font-normal text-fg-3">({share}%)</span>
        </span>
      </div>
    </div>
  );
}

export function AnomalyBreakdownChart({ data }: { data: AnomalyBreakdownDatum[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-line text-xs text-fg-2">
        Nessuna anomalia registrata nei confronti attivi.
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.count, 0);
  const chartHeight = Math.max(240, data.length * 36 + 32);

  return (
    <div className="space-y-3">
      <div
        style={{ height: `${chartHeight}px` }}
        className="w-full min-w-0"
        role="img"
        aria-label={`Grafico a barre della distribuzione anomalie per tipologia (${total} occorrenze totali)`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 6, right: 32, left: 4, bottom: 6 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--color-chart-grid)"
              horizontal={false}
            />
            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "var(--color-chart-axis)" }}
              axisLine={{ stroke: "var(--color-chart-grid)" }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={184}
              interval={0}
              tick={{ fontSize: 11.5, fill: "var(--color-chart-label)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "var(--color-chart-cursor)", radius: 4 }}
              content={<ChartTooltip total={total} />}
            />
            <Bar dataKey="count" radius={[0, 5, 5, 0]} barSize={16} isAnimationActive={false}>
              {data.map((entry) => (
                <Cell key={entry.code} fill={TONE_VARS[entry.tone]} />
              ))}
              <LabelList
                dataKey="count"
                position="right"
                offset={8}
                style={{
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  fill: "var(--color-chart-label)",
                  fontWeight: 500,
                }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Accessible text summary table for screen readers */}
      <table className="sr-only">
        <caption>Distribuzione anomalie per tipologia</caption>
        <thead>
          <tr>
            <th>Tipologia anomalia</th>
            <th>Occorrenze</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.code}>
              <td>{row.label}</td>
              <td>{row.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
