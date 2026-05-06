"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import type { LanguageStat } from "@/types/github";
import { SectionCard } from "@/components/shared/SectionCard";
import { ChartWrapper } from "@/components/shared/ChartWrapper";

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as LanguageStat;
  return (
    <div style={{
      background: "#09090B",
      border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: 8,
      padding: "8px 12px",
      boxShadow: "0 20px 48px rgba(0,0,0,0.8)",
      fontSize: 12,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 8, height: 8, borderRadius: 2, background: d.color, display: "inline-block" }} />
        <span style={{ color: d.color, fontWeight: 700 }}>{d.name}</span>
        <span style={{ color: "#71717A", marginLeft: 4 }}>{d.percentage}%</span>
      </div>
      <p style={{ color: "#52525B", fontSize: 11, marginTop: 4 }}>{d.count} repositories</p>
    </div>
  );
};

export function LanguageDonut({ languages }: { languages: LanguageStat[] }) {
  const langCount = languages.length;
  return (
    <SectionCard title="Language Stack" subtitle="By repository count">
      <div className="flex items-center gap-5">
        {/* Donut with center label */}
        <div style={{ position: "relative", width: 136, height: 136, flexShrink: 0 }}>
          <ChartWrapper height={136}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={languages}
                  cx="50%" cy="50%"
                  innerRadius={42} outerRadius={62}
                  paddingAngle={2}
                  dataKey="percentage"
                  startAngle={90}
                  endAngle={-270}
                  strokeWidth={0}
                >
                  {languages.map((lang, i) => (
                    <Cell key={i} fill={lang.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartWrapper>
          {/* Center label */}
          <div style={{
            position: "absolute", inset: 0,
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            pointerEvents: "none",
          }}>
            <span style={{
              fontSize: 18, fontWeight: 900, color: "var(--text-base)",
              letterSpacing: "-0.04em", lineHeight: 1,
            }}>
              {langCount}
            </span>
            <span style={{
              fontSize: 8.5, fontWeight: 700, color: "var(--text-muted)",
              textTransform: "uppercase", letterSpacing: "0.1em", marginTop: 2,
            }}>
              LANG{langCount !== 1 ? "S" : ""}
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 min-w-0 space-y-2.5">
          {languages.map((lang) => (
            <div key={lang.name}>
              <div className="flex items-center gap-2 mb-1">
                <span style={{
                  width: 8, height: 8, borderRadius: 2, background: lang.color,
                  flexShrink: 0, display: "inline-block",
                  boxShadow: `0 0 5px ${lang.color}66`,
                }} />
                <span className="flex-1 text-[12px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {lang.name}
                </span>
                <span className="text-[11px] tabular-nums font-semibold" style={{ color: lang.color }}>
                  {lang.percentage}%
                </span>
              </div>
              {/* Progress bar */}
              <div style={{ height: 2, background: "rgba(255,255,255,0.05)", borderRadius: 2, overflow: "hidden" }}>
                <div style={{
                  height: "100%",
                  width: `${lang.percentage}%`,
                  background: lang.color,
                  borderRadius: 2,
                  transition: "width 0.8s cubic-bezier(0.16,1,0.3,1)",
                  boxShadow: `0 0 6px ${lang.color}55`,
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionCard>
  );
}
