"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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

const TONE_COLORS: Record<AnomalyBreakdownDatum["tone"], string> = {
  danger: "#C93636",
  warning: "#B76B08",
  brand: "#2457E6",
};

export function AnomalyBreakdownChart({ data }: { data: AnomalyBreakdownDatum[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-[var(--color-border-default)] text-xs text-[var(--color-ink-secondary)]">
        Nessuna anomalia registrata nei confronti attivi.
      </div>
    );
  }

  const chartHeight = Math.max(220, data.length * 34 + 28);

  return (
    <div className="space-y-3">
      <div
        style={{ height: `${chartHeight}px` }}
        className="w-full min-w-0"
        role="img"
        aria-label="Grafico a barre della distribuzione anomalie per tipologia"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 18, left: 4, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" horizontal={false} />
            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "#526075" }}
              axisLine={{ stroke: "#E5E7EB" }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={168}
              interval={0}
              tick={{ fontSize: 11, fill: "#111827" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "#F1F3F7" }}
              contentStyle={{
                backgroundColor: "#FFFFFF",
                borderColor: "#E5E7EB",
                borderRadius: "8px",
                fontSize: "12px",
                color: "#111827",
                boxShadow: "0 4px 12px rgba(17,24,39,0.08)",
              }}
              formatter={(value) => [`${value} occorrenze`, "Rilevate"]}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={16} isAnimationActive={false}>
              {data.map((entry) => (
                <Cell key={entry.code} fill={TONE_COLORS[entry.tone]} />
              ))}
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
