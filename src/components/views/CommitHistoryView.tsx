"use client";

import type { DeveloperProfile, GitHubEvent } from "@/types/github";
import { SectionCard } from "@/components/shared/SectionCard";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { ChartWrapper } from "@/components/shared/ChartWrapper";
import { timeAgo, formatNumber } from "@/lib/utils";
import {
  GitCommitHorizontal, GitBranch, Star, GitPullRequest,
  GitMerge, Activity, GitFork,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

function eventIcon(type: string) {
  if (type === "PushEvent")        return <GitCommitHorizontal size={12} />;
  if (type === "CreateEvent")      return <GitBranch size={12} />;
  if (type === "WatchEvent")       return <Star size={12} />;
  if (type === "PullRequestEvent") return <GitPullRequest size={12} />;
  if (type === "ForkEvent")        return <GitFork size={12} />;
  return <Activity size={12} />;
}
function eventIconColor(type: string) {
  if (type === "PushEvent")        return "#3B82F6";
  if (type === "CreateEvent")      return "#10B981";
  if (type === "WatchEvent")       return "#F59E0B";
  if (type === "PullRequestEvent") return "#8B5CF6";
  if (type === "ForkEvent")        return "#06B6D4";
  return "#71717A";
}
function eventLabel(e: GitHubEvent): string {
  const repo = e.repo.name.split("/")[1];
  if (e.type === "PushEvent") {
    const n = e.payload.size ?? e.payload.commits?.length ?? 1;
    return `Pushed ${n} commit${n > 1 ? "s" : ""} to ${repo}`;
  }
  if (e.type === "CreateEvent") return `Created ${e.payload.ref_type ?? "branch"} in ${repo}`;
  if (e.type === "WatchEvent") return `Starred ${repo}`;
  if (e.type === "PullRequestEvent") return `${e.payload.action ?? "Opened"} PR in ${repo}`;
  if (e.type === "ForkEvent") return `Forked ${repo}`;
  return `${e.type.replace("Event", "")} on ${repo}`;
}

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#09090B",
      border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: 10,
      padding: "10px 14px",
      boxShadow: "0 20px 48px rgba(0,0,0,0.8)",
      fontSize: 12,
    }}>
      <p style={{ color: "#52525B", marginBottom: 6, fontWeight: 600, fontSize: 11 }}>{label}</p>
      <p style={{ color: "#3B82F6", fontWeight: 700 }}>
        {payload[0]?.value} commit{payload[0]?.value !== 1 ? "s" : ""}
      </p>
    </div>
  );
};

const DayTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#09090B",
      border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: 10,
      padding: "10px 14px",
      boxShadow: "0 20px 48px rgba(0,0,0,0.8)",
      fontSize: 12,
    }}>
      <p style={{ color: "#52525B", marginBottom: 6, fontWeight: 600, fontSize: 11 }}>{label}</p>
      <p style={{ color: "#10B981", fontWeight: 700 }}>
        {payload[0]?.value} commit{payload[0]?.value !== 1 ? "s" : ""}
      </p>
    </div>
  );
};

export function CommitHistoryView({ profile }: { profile: DeveloperProfile }) {
  const { events, weeklyData, totalCommits, commitStreak } = profile;

  const pushEvents = events.filter((e) => e.type === "PushEvent");
  const avgPerWeek = weeklyData.length
    ? Math.round(weeklyData.reduce((s, w) => s + w.commits, 0) / weeklyData.length)
    : 0;

  const dayDist = Array(7).fill(0);
  pushEvents.forEach((e) => {
    dayDist[new Date(e.created_at).getDay()] += e.payload.size ?? 1;
  });
  const dayChartData = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => ({
    day,
    commits: dayDist[i],
  }));

  const maxDay = Math.max(...dayChartData.map((d) => d.commits));

  const EVENT_TYPES = ["PushEvent", "CreateEvent", "WatchEvent", "PullRequestEvent", "ForkEvent"] as const;
  const EVENT_LABELS: Record<string, string> = {
    PushEvent: "Push",
    CreateEvent: "Create",
    WatchEvent: "Star",
    PullRequestEvent: "Pull Request",
    ForkEvent: "Fork",
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
        <MetricCard label="Total Commits"  value={`${formatNumber(totalCommits)}+`} delta="All-time estimated"      icon={<GitCommitHorizontal size={13} />} />
        <MetricCard label="Commit Streak"  value={`${commitStreak}d`}               delta="Current streak 🔥"       icon={<Activity size={13} />} />
        <MetricCard label="Avg / Week"     value={avgPerWeek.toString()}             delta="16-week rolling avg"    icon={<Activity size={13} />} />
        <MetricCard label="Active Repos"   value={new Set(pushEvents.map((e) => e.repo.name)).size.toString()} delta="Pushed to recently" icon={<GitBranch size={13} />} />
      </div>

      {/* Weekly bar */}
      <SectionCard title="Weekly Commit Volume" subtitle="Last 16 weeks">
        <ChartWrapper height={195}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
              <defs>
                <linearGradient id="weekBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#3B82F6" stopOpacity={1} />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity={0.7} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 10.5, fill: "#52525B" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10.5, fill: "#52525B" }} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.025)" }} />
              <Bar
                dataKey="commits"
                fill="url(#weekBarGrad)"
                radius={[5, 5, 0, 0]}
                maxBarSize={24}
                style={{ filter: "drop-shadow(0 0 6px rgba(59,130,246,0.35))" }}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </SectionCard>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Day-of-week */}
        <SectionCard title="Commits by Day of Week" subtitle="When you code most">
          <ChartWrapper height={170}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dayChartData} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10.5, fill: "#52525B" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10.5, fill: "#52525B" }} tickLine={false} axisLine={false} />
                <Tooltip content={<DayTooltip />} cursor={{ fill: "rgba(255,255,255,0.025)" }} />
                <Bar dataKey="commits" radius={[5, 5, 0, 0]} maxBarSize={32}>
                  {dayChartData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={entry.commits === maxDay && maxDay > 0 ? "#10B981" : "rgba(16,185,129,0.35)"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartWrapper>
        </SectionCard>

        {/* Activity breakdown */}
        <SectionCard title="Activity Breakdown" subtitle="By event type">
          <div className="space-y-4">
            {EVENT_TYPES.map((type) => {
              const count = events.filter((e) => e.type === type).length;
              const pct = events.length ? Math.round((count / events.length) * 100) : 0;
              const color = eventIconColor(type);
              return (
                <div key={type}>
                  <div className="flex justify-between mb-1.5" style={{ fontSize: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <div style={{
                        width: 20, height: 20, borderRadius: 6,
                        background: `${color}14`, border: `1px solid ${color}28`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color,
                      }}>
                        {eventIcon(type)}
                      </div>
                      <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                        {EVENT_LABELS[type]}
                      </span>
                    </div>
                    <span style={{ color: "var(--text-secondary)", fontVariantNumeric: "tabular-nums" }}>
                      {count} · {pct}%
                    </span>
                  </div>
                  <div style={{ height: 4, background: "rgba(255,255,255,0.05)", borderRadius: 2, overflow: "hidden" }}>
                    <div style={{
                      height: "100%",
                      width: `${pct}%`,
                      background: `linear-gradient(90deg, ${color}cc, ${color})`,
                      borderRadius: 2,
                      transition: "width 0.8s cubic-bezier(0.16,1,0.3,1)",
                      boxShadow: `0 0 8px ${color}44`,
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>

      {/* Timeline */}
      <SectionCard title="Activity Timeline" subtitle="Recent public events — chronological">
        <div style={{ position: "relative", paddingLeft: 32 }}>
          {/* Vertical guide */}
          <div style={{
            position: "absolute", left: 10, top: 0, bottom: 0, width: 1,
            background: "linear-gradient(to bottom, rgba(255,255,255,0.08), rgba(255,255,255,0.02))",
          }} />

          <div className="space-y-3">
            {events.slice(0, 20).map((event) => {
              const color = eventIconColor(event.type);
              return (
                <div key={event.id} className="relative flex gap-3">
                  {/* Timeline dot */}
                  <div style={{
                    position: "absolute", left: -22, top: 6,
                    width: 22, height: 22, borderRadius: "50%",
                    background: "var(--bg-surface)",
                    border: `1.5px solid ${color}44`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color,
                    boxShadow: `0 0 8px ${color}22`,
                  }}>
                    {eventIcon(event.type)}
                  </div>

                  {/* Content */}
                  <div
                    className="flex-1 min-w-0 rounded-xl px-4 py-3 border transition-all hover:border-white/10"
                    style={{ background: "var(--bg-overlay)", borderColor: "var(--border-card)" }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.025)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.background = "var(--bg-overlay)";
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span style={{
                          fontSize: 9.5, fontWeight: 700, color,
                          background: `${color}14`, border: `1px solid ${color}28`,
                          borderRadius: 4, padding: "2px 6px",
                          textTransform: "uppercase", letterSpacing: "0.06em",
                          flexShrink: 0,
                        }}>
                          {event.type.replace("Event", "")}
                        </span>
                        <p style={{
                          fontSize: 12.5, fontWeight: 500, color: "var(--text-base)",
                          letterSpacing: "-0.01em", overflow: "hidden",
                          textOverflow: "ellipsis", whiteSpace: "nowrap",
                        }}>
                          {eventLabel(event)}
                        </p>
                      </div>
                      <span style={{
                        fontSize: 11, color: "var(--text-muted)",
                        flexShrink: 0, whiteSpace: "nowrap",
                      }}>
                        {timeAgo(event.created_at)}
                      </span>
                    </div>
                    {event.payload.commits?.[0] && (
                      <p style={{
                        fontSize: 11, color: "var(--text-secondary)",
                        marginTop: 4, overflow: "hidden",
                        textOverflow: "ellipsis", whiteSpace: "nowrap",
                        fontFamily: "monospace",
                        opacity: 0.75,
                      }}>
                        {event.payload.commits[0].message.split("\n")[0]}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
