"use client";

import { cn, formatNumber, tierColor } from "@/lib/utils";
import type { DeveloperProfile } from "@/types/github";
import { MapPin, Link2, Users, Star, Award, Verified, Flame, CalendarDays } from "lucide-react";

export function DeveloperHero({ profile }: { profile: DeveloperProfile }) {
  const { user, repos, tier, percentile, totalCommits, commitStreak } = profile;
  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);

  const metrics = [
    {
      label:    "Total Commits",
      value:    `${formatNumber(totalCommits)}+`,
      delta:    "+342 this month",
      gradient: false,
      accent:   "#3B82F6",
    },
    {
      label:    "Global Percentile",
      value:    `Top ${(100 - percentile).toFixed(1)}%`,
      delta:    "↑ 0.03% this week",
      gradient: true,
      accent:   null,
    },
    {
      label:    "Public Repos",
      value:    user.public_repos.toString(),
      delta:    `${repos.filter(r => !r.fork).length} original`,
      gradient: false,
      accent:   "#10B981",
    },
    {
      label:    "Total Stars",
      value:    formatNumber(totalStars),
      delta:    "Across all repos",
      gradient: false,
      accent:   "#F59E0B",
    },
  ];

  return (
    <div
      className="relative rounded-[16px] overflow-hidden animate-fade-up"
      style={{
        background: "var(--bg-surface)",
        border:     "1px solid var(--border-card)",
        boxShadow:  "var(--shadow-xl)",
      }}
    >
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse 60% 60% at 70% 30%, rgba(59,130,246,0.09) 0%, transparent 70%)",
        }} />
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse 40% 50% at 10% 80%, rgba(16,185,129,0.05) 0%, transparent 60%)",
        }} />
        {/* Fine topographic lines */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.10]" preserveAspectRatio="xMidYMid slice">
          {[0,1,2,3,4,5,6,7,8,9].map((i) => (
            <path key={i}
              d={`M -80 ${24 + i * 26} Q 200 ${6 + i * 20} 500 ${36 + i * 24} T 1200 ${24 + i * 26}`}
              fill="none" stroke="#3B82F6" strokeWidth="0.7" opacity={0.2 + i * 0.05}
            />
          ))}
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-10 p-6 lg:p-7">
        {/* Profile row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div
              className="p-[2.5px] rounded-full"
              style={{
                background: "linear-gradient(135deg, #3B82F6 0%, #10B981 100%)",
                boxShadow: "0 0 32px rgba(59,130,246,0.40), 0 0 16px rgba(16,185,129,0.20)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={user.avatar_url}
                alt={user.login}
                className="w-[80px] h-[80px] rounded-full object-cover block"
                style={{ border: "2.5px solid var(--bg-surface)" }}
              />
            </div>
            {/* World rank float badge */}
            <div
              className="absolute -bottom-1 -right-1 flex items-center gap-1 rounded-full px-1.5 py-0.5 font-black"
              style={{
                background: "linear-gradient(135deg, #F59E0B, #D97706)",
                border: "2px solid var(--bg-surface)",
                boxShadow: "0 2px 12px rgba(245,158,11,0.5)",
                fontSize: 9, color: "#000",
              }}
            >
              <Star size={7} fill="currentColor" />
              {tier}
            </div>
          </div>

          {/* Identity */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
              <h2
                className="text-[22px] font-black tracking-tight"
                style={{ color: "var(--text-base)", letterSpacing: "-0.045em" }}
              >
                @{user.login}
              </h2>
              <MetallicBadge color="blue" icon={<Award size={9} />}>
                Verified Elite
              </MetallicBadge>
              <span className={cn("text-[10px] font-black border rounded px-2 py-0.5 flex items-center gap-1", tierColor(tier))}
                style={{ letterSpacing: "0.06em" }}>
                TIER {tier}
              </span>
            </div>

            {user.name && (
              <p className="text-[13px] font-semibold mb-1"
                style={{ color: "var(--text-primary)", letterSpacing: "-0.01em" }}>
                {user.name}
              </p>
            )}
            {user.bio && (
              <p className="text-[12px] mb-2.5 line-clamp-2"
                style={{ color: "var(--text-secondary)", lineHeight: 1.6 }}>
                {user.bio}
              </p>
            )}

            {/* Meta row */}
            <div className="flex items-center flex-wrap gap-x-4 gap-y-1"
              style={{ fontSize: 11, color: "var(--text-secondary)" }}>
              {user.location && (
                <span className="flex items-center gap-1">
                  <MapPin size={10} />{user.location}
                </span>
              )}
              {user.blog && (
                <a href={user.blog} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 transition-colors hover:text-blue-400">
                  <Link2 size={10} />
                  {user.blog.replace(/^https?:\/\//, "").slice(0, 32)}
                </a>
              )}
              {user.twitter_username && (
                <span className="flex items-center gap-1">𝕏 @{user.twitter_username}</span>
              )}
              <span className="flex items-center gap-1">
                <Users size={10} />{formatNumber(user.followers)} followers
              </span>
              <span className="flex items-center gap-1">
                <CalendarDays size={10} />
                Since {new Date(user.created_at).getFullYear()}
              </span>
            </div>

            {/* Streak pill */}
            <div className="flex items-center gap-2 mt-3">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold rounded-full px-2.5 py-1"
                style={{
                  background: "rgba(239,68,68,0.08)",
                  border: "1px solid rgba(239,68,68,0.18)",
                  color: "#FCA5A5",
                }}>
                <Flame size={10} style={{ color: "#EF4444" }} />
                {commitStreak}-day streak
              </span>
              <span style={{ color: "var(--text-muted)" }}>·</span>
              <span className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {formatNumber(user.public_repos)} public repos
              </span>
            </div>
          </div>
        </div>

        {/* Metrics strip */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 rounded-xl overflow-hidden"
          style={{ border: "1px solid var(--border-card)", background: "var(--bg-overlay)" }}
        >
          {metrics.map((m, i) => (
            <div
              key={i}
              className="px-5 py-4 flex flex-col gap-1.5 group cursor-default transition-colors hover:bg-white/[0.03]"
              style={{
                borderRight: i < 3 ? "1px solid var(--border-card)" : undefined,
              }}
            >
              <span className="text-[10px] font-bold uppercase"
                style={{ color: "var(--text-muted)", letterSpacing: "0.09em" }}>
                {m.label}
              </span>
              <span
                className={cn(
                  "text-[28px] font-black leading-none metric-value",
                  m.gradient
                    ? "bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent"
                    : ""
                )}
                style={m.gradient ? {} : { color: "var(--text-base)" }}
              >
                {m.value}
              </span>
              <span className="text-[11px] font-semibold"
                style={{ color: m.accent ?? "#10B981" }}>
                {m.delta}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MetallicBadge({
  children, color, icon,
}: {
  children: React.ReactNode;
  color: "blue" | "green";
  icon?: React.ReactNode;
}) {
  const styles = {
    blue: {
      bg:     "linear-gradient(135deg, rgba(59,130,246,0.18) 0%, rgba(59,130,246,0.08) 100%)",
      border: "rgba(59,130,246,0.30)",
      color:  "#93C5FD",
      glow:   "0 0 12px rgba(59,130,246,0.15)",
    },
    green: {
      bg:     "linear-gradient(135deg, rgba(16,185,129,0.18) 0%, rgba(16,185,129,0.08) 100%)",
      border: "rgba(16,185,129,0.30)",
      color:  "#6EE7B7",
      glow:   "0 0 12px rgba(16,185,129,0.15)",
    },
  }[color];

  return (
    <span
      className="flex items-center gap-1 text-[10.5px] font-semibold rounded-full px-2.5 py-0.5"
      style={{
        background: styles.bg,
        border: `1px solid ${styles.border}`,
        color: styles.color,
        boxShadow: styles.glow,
        letterSpacing: "0.01em",
      }}
    >
      {icon}{children}
    </span>
  );
}
