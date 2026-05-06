"use client";

import {
  RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer, Tooltip,
} from "recharts";
import type { DeveloperProfile } from "@/types/github";
import { SectionCard } from "@/components/shared/SectionCard";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { ChartWrapper } from "@/components/shared/ChartWrapper";
import { cn, tierColor, formatNumber } from "@/lib/utils";
import { Trophy, Globe, Award, TrendingUp, CheckCircle, Lock } from "lucide-react";

function CompBar({ label, you, avg, top }: { label: string; you: number; avg: number; top: number }) {
  const youPct = Math.min(100, (you / top) * 100);
  const avgPct = Math.min(100, (avg / top) * 100);
  return (
    <div>
      <div className="flex justify-between mb-1.5" style={{ fontSize: 12 }}>
        <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{label}</span>
        <span style={{ color: "var(--text-secondary)", fontVariantNumeric: "tabular-nums" }}>
          {formatNumber(you)} / {formatNumber(top)} (top)
        </span>
      </div>
      <div style={{ height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 3, overflow: "hidden", position: "relative" }}>
        {/* Avg marker */}
        <div style={{
          position: "absolute", top: 0, bottom: 0, width: 1,
          background: "rgba(245,158,11,0.7)", left: `${avgPct}%`,
          zIndex: 2,
        }} />
        <div style={{
          height: "100%", width: `${youPct}%`,
          background: "linear-gradient(90deg, #1D4ED8, #3B82F6)",
          borderRadius: 3,
          transition: "width 0.8s cubic-bezier(0.16,1,0.3,1)",
          boxShadow: "0 0 8px rgba(59,130,246,0.4)",
        }} />
      </div>
      <div className="flex justify-between mt-1" style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
        <span style={{ color: "#93C5FD" }}>You: {formatNumber(you)}</span>
        <span style={{ color: "#F59E0B" }}>Avg: {formatNumber(avg)}</span>
        <span>Top: {formatNumber(top)}</span>
      </div>
    </div>
  );
}

export function GlobalRankingView({ profile }: { profile: DeveloperProfile }) {
  const { user, repos, percentile, worldRank, tier } = profile;
  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  const topPct = (100 - percentile).toFixed(1);

  const gaugeData = [{ name: "Percentile", value: percentile, fill: "url(#rankGrad)" }];

  const milestones = [
    { label: "100+ Stars",      icon: "⭐", achieved: totalStars >= 100 },
    { label: "1k Followers",    icon: "👥", achieved: user.followers >= 1000 },
    { label: "50+ Repos",       icon: "📦", achieved: user.public_repos >= 50 },
    { label: "5k Stars",        icon: "🌟", achieved: totalStars >= 5000 },
    { label: "10k Followers",   icon: "🔥", achieved: user.followers >= 10000 },
    { label: "100+ Repos",      icon: "🗂️", achieved: user.public_repos >= 100 },
    { label: "50k Stars",       icon: "💎", achieved: totalStars >= 50000 },
    { label: "S+ Tier",         icon: "🏆", achieved: tier === "S+" },
  ];

  const achieved = milestones.filter((m) => m.achieved).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
        <MetricCard label="Global Percentile" value={`Top ${topPct}%`}      delta="vs. 100M+ developers"  icon={<Globe size={13} />} />
        <MetricCard label="World Rank"        value={`#${formatNumber(worldRank)}`} delta="Estimated position" icon={<Trophy size={13} />} />
        <MetricCard label="Developer Tier"    value={`Tier ${tier}`}        delta={percentile >= 99 ? "Elite performer" : "High performer"} icon={<Award size={13} />} />
        <MetricCard label="Follower Rank"     value={`${(100 - Math.min(99.9, (user.followers / 100000) * 90)).toFixed(1)}%`}
          delta={`${formatNumber(user.followers)} followers`} icon={<TrendingUp size={13} />} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Radial gauge */}
        <SectionCard title="Percentile Gauge" subtitle="Global developer standing">
          <div className="relative flex flex-col items-center">
            <ChartWrapper height={220}>
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="55%" innerRadius="60%" outerRadius="90%"
                  startAngle={180} endAngle={0} data={gaugeData}>
                  <defs>
                    <linearGradient id="rankGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%"   stopColor="#1D4ED8" />
                      <stop offset="50%"  stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                  </defs>
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                  <RadialBar
                    dataKey="value"
                    cornerRadius={6}
                    background={{ fill: "rgba(255,255,255,0.04)" }}
                  />
                  <Tooltip
                    content={({ active, payload }) =>
                      active && payload?.length ? (
                        <div style={{
                          background: "#09090B", border: "1px solid rgba(255,255,255,0.12)",
                          borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "#FAFAFA",
                          boxShadow: "0 16px 40px rgba(0,0,0,0.7)",
                        }}>
                          {payload[0].value}th percentile
                        </div>
                      ) : null
                    }
                  />
                </RadialBarChart>
              </ResponsiveContainer>
            </ChartWrapper>

            {/* Center overlay */}
            <div className="absolute text-center" style={{ bottom: 28 }}>
              <p className="font-black metric-value"
                style={{ fontSize: 44, color: "var(--text-base)", letterSpacing: "-0.05em", lineHeight: 1 }}>
                {percentile}%
              </p>
              <p style={{ fontSize: 10, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.1em", marginTop: 4 }}>
                Global Percentile
              </p>
              <span className={cn("text-[11px] font-black border rounded px-3 py-1 mt-2 inline-block", tierColor(tier))}>
                Tier {tier}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-5 border-t mt-2" style={{ borderColor: "var(--border-card)" }}>
            {[
              { label: "World Rank", val: `#${formatNumber(worldRank)}` },
              { label: "Top %",      val: `${topPct}%` },
              { label: "Tier",       val: tier },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-black metric-value" style={{ fontSize: 20, color: "var(--text-base)", letterSpacing: "-0.03em" }}>
                  {s.val}
                </p>
                <p style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.09em", marginTop: 2 }}>
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Milestones */}
        <SectionCard
          title="Milestone Achievements"
          subtitle="Career progress tracker"
          action={
            <span style={{
              fontSize: 11, color: achieved === milestones.length ? "#10B981" : "var(--text-muted)",
              fontWeight: 700, fontVariantNumeric: "tabular-nums",
            }}>
              {achieved} / {milestones.length}
            </span>
          }
        >
          <div className="grid grid-cols-2 gap-3">
            {milestones.map((m) => (
              <div
                key={m.label}
                className="flex items-center gap-2.5 p-3.5 rounded-xl border text-xs font-semibold transition-all"
                style={{
                  borderColor: m.achieved ? "rgba(16,185,129,0.25)" : "var(--border-card)",
                  background:  m.achieved ? "rgba(16,185,129,0.06)" : "rgba(255,255,255,0.015)",
                  color:       m.achieved ? "#6EE7B7" : "var(--text-muted)",
                }}
              >
                <span style={{ fontSize: 16, opacity: m.achieved ? 1 : 0.2 }}>{m.icon}</span>
                <div className="min-w-0">
                  <p className="truncate">{m.label}</p>
                </div>
                {m.achieved
                  ? <CheckCircle size={12} style={{ color: "#10B981", flexShrink: 0, marginLeft: "auto" }} />
                  : <Lock size={11} style={{ color: "var(--text-muted)", flexShrink: 0, marginLeft: "auto", opacity: 0.4 }} />
                }
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* You vs Peers */}
      <SectionCard title="You vs. Peers" subtitle="Comparison with average and top 1% developers">
        <div className="space-y-6">
          <div style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 12, marginBottom: -8 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 20, height: 2, background: "linear-gradient(90deg,#1D4ED8,#3B82F6)", display: "inline-block", borderRadius: 1 }} />
              You
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 8, height: 8, background: "rgba(245,158,11,0.7)", display: "inline-block", borderRadius: "50%" }} />
              Average
            </span>
          </div>
          <CompBar label="Repository Count" you={user.public_repos}                    avg={28}   top={250} />
          <CompBar label="Total Stars"      you={Math.min(totalStars, 50000)}          avg={120}  top={50000} />
          <CompBar label="Followers"        you={Math.min(user.followers, 200000)}     avg={45}   top={200000} />
        </div>
      </SectionCard>
    </div>
  );
}
