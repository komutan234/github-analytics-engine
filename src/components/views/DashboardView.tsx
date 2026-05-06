"use client";

import type { DeveloperProfile } from "@/types/github";
import { DeveloperHero } from "@/components/dashboard/DeveloperHero";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { CommitVelocityChart } from "@/components/dashboard/CommitVelocityChart";
import { LanguageDonut } from "@/components/dashboard/LanguageDonut";
import { ContributionHeatmap } from "@/components/dashboard/ContributionHeatmap";
import { SectionCard } from "@/components/shared/SectionCard";
import { formatNumber, timeAgo } from "@/lib/utils";
import { GitCommitHorizontal, Star, Users, GitFork, Activity, Zap, GitBranch } from "lucide-react";

export function DashboardView({ profile }: { profile: DeveloperProfile }) {
  const { user, repos, events, languages, heatmapData, weeklyData, totalCommits } = profile;

  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  const totalForks = repos.reduce((s, r) => s + r.forks_count, 0);

  const topRepos = [...repos]
    .filter((r) => !r.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <DeveloperHero profile={profile} />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
        <MetricCard label="Total Commits"  value={`${formatNumber(totalCommits)}+`} delta="+342 this month"                    icon={<GitCommitHorizontal size={13} />} />
        <MetricCard label="Total Stars"    value={formatNumber(totalStars)}          delta={`${repos.filter(r=>!r.fork).length} original repos`} icon={<Star size={13} />} />
        <MetricCard label="Followers"      value={formatNumber(user.followers)}      delta={`${user.following} following`}      icon={<Users size={13} />} />
        <MetricCard label="Total Forks"    value={formatNumber(totalForks)}          delta="Across all repos"                   icon={<GitFork size={13} />} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2"><CommitVelocityChart data={weeklyData} /></div>
        <LanguageDonut languages={languages} />
      </div>

      {/* Heatmap */}
      <ContributionHeatmap data={heatmapData} />

      {/* Bottom row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Top Repos */}
        <SectionCard
          title="Top Repositories"
          subtitle="Sorted by star count"
          action={
            <a href={user.html_url} target="_blank" rel="noopener noreferrer"
              style={{ fontSize: 11.5, color: "var(--accent)", textDecoration: "none" }}
              className="hover:underline">
              View all →
            </a>
          }
          noPad
        >
          <div>
            {topRepos.map((repo, i) => (
              <div key={repo.id}
                className="flex items-center gap-3 px-6 py-3.5 border-b transition-colors hover:bg-white/[0.02]"
                style={{ borderColor: "var(--border-card)" }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", width: 16, textAlign: "center", flexShrink: 0 }}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <a href={repo.html_url} target="_blank" rel="noopener noreferrer"
                    className="block font-semibold truncate hover:text-blue-400 transition-colors"
                    style={{ fontSize: 12.5, color: "var(--text-base)", letterSpacing: "-0.01em" }}>
                    {repo.name}
                  </a>
                  {repo.description && (
                    <p className="truncate mt-0.5" style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                      {repo.description}
                    </p>
                  )}
                </div>
                {repo.language && (
                  <span className="flex-shrink-0 text-[10.5px] font-semibold rounded px-1.5 py-0.5"
                    style={{ background: "rgba(255,255,255,0.05)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}>
                    {repo.language}
                  </span>
                )}
                <span className="flex items-center gap-1 flex-shrink-0"
                  style={{ fontSize: 11, color: "#F59E0B" }}>
                  <Star size={10} fill="currentColor" />
                  {formatNumber(repo.stargazers_count)}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Recent Activity */}
        <SectionCard title="Recent Activity" subtitle="Latest public events" noPad>
          <div>
            {events.slice(0, 8).map((event) => {
              const Icon = event.type === "PushEvent" ? Activity
                        : event.type === "WatchEvent" ? Star
                        : event.type === "CreateEvent" ? GitBranch
                        : Zap;
              const iconColor = event.type === "PushEvent" ? "#3B82F6"
                              : event.type === "WatchEvent" ? "#F59E0B"
                              : event.type === "CreateEvent" ? "#10B981"
                              : "#8B5CF6";
              return (
                <div key={event.id}
                  className="flex items-start gap-3 px-6 py-3.5 border-b transition-colors hover:bg-white/[0.02]"
                  style={{ borderColor: "var(--border-card)" }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: `${iconColor}12`, border: `1px solid ${iconColor}22` }}>
                    <Icon size={12} style={{ color: iconColor }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate" style={{ fontSize: 12.5, color: "var(--text-base)", letterSpacing: "-0.01em" }}>
                      {event.type.replace("Event", "")} →{" "}
                      <span style={{ color: "var(--accent)" }}>
                        {event.repo.name.split("/")[1]}
                      </span>
                    </p>
                    {event.payload.commits?.[0] && (
                      <p className="truncate mt-0.5" style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                        {event.payload.commits[0].message.split("\n")[0]}
                      </p>
                    )}
                  </div>
                  <span className="flex-shrink-0 whitespace-nowrap" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                    {timeAgo(event.created_at)}
                  </span>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
