"use client";

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import type { WeeklyCommitData } from "@/types/github";
import { SectionCard } from "@/components/shared/SectionCard";
import { ChartWrapper } from "@/components/shared/ChartWrapper";

// ── Premium Tooltip ───────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#09090B",
      border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: 10,
      padding: "10px 14px",
      boxShadow: "0 20px 48px rgba(0,0,0,0.8)",
      fontSize: 12,
      minWidth: 140,
    }}>
      <p style={{ color: "#52525B", marginBottom: 8, fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
        Week of {label}
      </p>
      {payload.map((p: any) => (
        <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: p.color, flexShrink: 0, display: "inline-block" }} />
          <span style={{ color: "#A1A1AA", flex: 1 }}>
            {p.name === "commits" ? "Commits" : "Reviews"}
          </span>
          <span style={{ color: p.color, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
            {p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export function CommitVelocityChart({ data }: { data: WeeklyCommitData[] }) {
  return (
    <SectionCard
      title="Commit Velocity"
      subtitle="16-week rolling · Weekly frequency"
      action={
        <div className="flex items-center gap-4" style={{ fontSize: 11, color: "var(--text-secondary)" }}>
          <LegendDot color="#3B82F6" label="Commits" />
          <LegendDot color="#10B981" label="Reviews" />
        </div>
      }
    >
      <ChartWrapper height={185}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 6, right: 4, bottom: 0, left: -24 }}>
            <defs>
              <linearGradient id="commitGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#3B82F6" stopOpacity={0.30} />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="reviewGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#10B981" stopOpacity={0.20} />
                <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
            <XAxis
              dataKey="week"
              tick={{ fontSize: 10.5, fill: "#52525B", fontFamily: "Inter, sans-serif" }}
              tickLine={false}
              axisLine={false}
              dy={6}
            />
            <YAxis
              tick={{ fontSize: 10.5, fill: "#52525B", fontFamily: "Inter, sans-serif" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: "rgba(255,255,255,0.06)", strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="commits"
              stroke="#3B82F6"
              strokeWidth={2.5}
              fill="url(#commitGrad)"
              dot={false}
              activeDot={{ r: 5, fill: "#3B82F6", stroke: "#09090B", strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="reviews"
              stroke="#10B981"
              strokeWidth={2}
              fill="url(#reviewGrad)"
              dot={false}
              activeDot={{ r: 4, fill: "#10B981", stroke: "#09090B", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartWrapper>
    </SectionCard>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span style={{ width: 8, height: 8, borderRadius: "50%", background: color, display: "inline-block", boxShadow: `0 0 6px ${color}88` }} />
      {label}
    </span>
  );
}
