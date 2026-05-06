"use client";

import { useMemo } from "react";
import type { DayActivity } from "@/types/github";
import { SectionCard } from "@/components/shared/SectionCard";
import { cn } from "@/lib/utils";

// 5 tiers: ghost → electric blue
const LEVEL_STYLES = [
  { bg: "rgba(255,255,255,0.04)", glow: false },
  { bg: "rgba(59,130,246,0.18)", glow: false },
  { bg: "rgba(59,130,246,0.40)", glow: false },
  { bg: "rgba(59,130,246,0.65)", glow: false },
  { bg: "#3B82F6",               glow: true  },
];

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export function ContributionHeatmap({ data }: { data: DayActivity[] }) {
  const weeks = useMemo(() => {
    const cols: DayActivity[][] = [];
    for (let i = 0; i < data.length; i += 7) cols.push(data.slice(i, i + 7));
    return cols;
  }, [data]);

  const monthPositions = useMemo(() => {
    const positions: { label: string; col: number }[] = [];
    weeks.forEach((week, i) => {
      if (week[0]) {
        const d = new Date(week[0].date);
        if (d.getDate() <= 7) positions.push({ label: MONTH_NAMES[d.getMonth()], col: i });
      }
    });
    return positions;
  }, [weeks]);

  const total = data.reduce((s, d) => s + d.count, 0);

  return (
    <SectionCard
      title="Contribution Heatmap"
      subtitle="365-day activity grid"
      action={
        <div className="flex items-center gap-1.5" style={{ fontSize: 10.5, color: "var(--text-secondary)" }}>
          <span>{total.toLocaleString()} contributions</span>
          <span style={{ color: "var(--text-muted)" }}>·</span>
          <span>Less</span>
          {LEVEL_STYLES.map((s, i) => (
            <span key={i} style={{
              width: 10, height: 10, borderRadius: 3,
              background: s.bg,
              display: "inline-block",
              boxShadow: s.glow ? "0 0 5px rgba(59,130,246,0.5)" : undefined,
            }} />
          ))}
          <span>More</span>
        </div>
      }
    >
      <div style={{ overflowX: "auto", paddingBottom: 4 }}>
        {/* Month labels */}
        <div style={{ position: "relative", display: "flex", marginBottom: 4, paddingLeft: 26 }}>
          {monthPositions.map((m, i) => (
            <span key={i} style={{
              position: "absolute",
              left: 26 + m.col * 13,
              fontSize: 10,
              color: "var(--text-muted)",
              userSelect: "none",
            }}>
              {m.label}
            </span>
          ))}
        </div>

        <div style={{ display: "flex", gap: 2 }}>
          {/* Day-of-week labels */}
          <div style={{ display: "flex", flexDirection: "column", gap: 2, marginRight: 4, flexShrink: 0 }}>
            {["","M","","W","","F",""].map((d, i) => (
              <span key={i} style={{
                fontSize: 9, color: "var(--text-muted)",
                height: 11, lineHeight: "11px",
                userSelect: "none",
              }}>
                {d}
              </span>
            ))}
          </div>

          {/* Grid */}
          {weeks.map((week, wi) => (
            <div key={wi} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {week.map((day, di) => {
                const style = LEVEL_STYLES[day.level];
                return (
                  <div
                    key={di}
                    title={`${day.date}: ${day.count} commit${day.count !== 1 ? "s" : ""}`}
                    style={{
                      width: 11, height: 11,
                      borderRadius: 3,
                      background: style.bg,
                      boxShadow: style.glow ? "0 0 5px rgba(59,130,246,0.55)" : undefined,
                      cursor: "default",
                      transition: "opacity 0.1s",
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = "0.7"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = "1"; }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </SectionCard>
  );
}
