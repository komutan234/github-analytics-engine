"use client";

import { useState, useCallback } from "react";
import type { DeveloperProfile } from "@/types/github";
import { fetchDeveloperProfile } from "@/lib/githubService";
import { SectionCard } from "@/components/shared/SectionCard";
import { SkeletonCard } from "@/components/shared/SkeletonCard";
import { ChartWrapper } from "@/components/shared/ChartWrapper";
import { cn, formatNumber, tierColor } from "@/lib/utils";
import { Search, Users, AlertCircle, Loader2, TrendingUp, TrendingDown, Minus } from "lucide-react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, Tooltip,
} from "recharts";

function StatRow({ label, a, b, aWins }: { label: string; a: string | number; b: string | number; aWins: boolean }) {
  const tied = String(a) === String(b);
  return (
    <div className="grid grid-cols-3 items-center py-3 border-b" style={{ borderColor: "var(--border-card)" }}>
      <span style={{ fontSize: 13.5, fontWeight: 700, color: aWins && !tied ? "#10B981" : "var(--text-secondary)" }}>
        {typeof a === "number" ? formatNumber(a) : a}
      </span>
      <div style={{ textAlign: "center" }}>
        <span style={{
          fontSize: 10.5, color: "var(--text-muted)",
          textTransform: "uppercase", letterSpacing: "0.09em", fontWeight: 700, display: "block",
        }}>
          {label}
        </span>
        {!tied && (
          <span style={{ display: "flex", justifyContent: "center", marginTop: 3 }}>
            {aWins
              ? <TrendingUp size={10} style={{ color: "#10B981" }} />
              : <TrendingDown size={10} style={{ color: "#3B82F6" }} />
            }
          </span>
        )}
      </div>
      <span style={{ fontSize: 13.5, fontWeight: 700, textAlign: "right", color: !aWins && !tied ? "#10B981" : "var(--text-secondary)" }}>
        {typeof b === "number" ? formatNumber(b) : b}
      </span>
    </div>
  );
}

export function PeerCompareView({ profile }: { profile: DeveloperProfile }) {
  const [inputVal,    setInputVal]    = useState("");
  const [peerProfile, setPeerProfile] = useState<DeveloperProfile | null>(null);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState<string | null>(null);

  const A = profile;
  const B = peerProfile;

  const handleSearch = useCallback(async () => {
    const val = inputVal.trim().replace(/^@/, "");
    if (!val) return;
    setLoading(true); setError(null); setPeerProfile(null);
    try {
      setPeerProfile(await fetchDeveloperProfile(val));
    } catch {
      setError(`Could not find GitHub user "${val}". Please check the username.`);
    } finally {
      setLoading(false);
    }
  }, [inputVal]);

  const aTotalStars = A.repos.reduce((s, r) => s + r.stargazers_count, 0);
  const bTotalStars = B ? B.repos.reduce((s, r) => s + r.stargazers_count, 0) : 0;

  const radarData = B ? [
    { metric: "Stars",      you: Math.min(100, Math.round(Math.log10(aTotalStars + 1) * 30)),     peer: Math.min(100, Math.round(Math.log10(bTotalStars + 1) * 30)) },
    { metric: "Followers",  you: Math.min(100, Math.round(Math.log10(A.user.followers + 1) * 30)), peer: Math.min(100, Math.round(Math.log10(B.user.followers + 1) * 30)) },
    { metric: "Repos",      you: Math.min(100, Math.round((A.user.public_repos / 200) * 100)),     peer: Math.min(100, Math.round((B.user.public_repos / 200) * 100)) },
    { metric: "Commits",    you: Math.min(100, Math.round((A.totalCommits / 20000) * 100)),         peer: Math.min(100, Math.round((B.totalCommits / 20000) * 100)) },
    { metric: "Percentile", you: Math.round(A.percentile),                                          peer: Math.round(B.percentile) },
    { metric: "Streak",     you: Math.min(100, A.commitStreak * 3),                                 peer: Math.min(100, B.commitStreak * 3) },
  ] : [];

  const winner = B ? (
    radarData.reduce((sum, d) => sum + (d.you - d.peer), 0) > 0 ? A.user.login : B.user.login
  ) : null;

  return (
    <div className="space-y-6">
      {/* Search */}
      <SectionCard title="Compare with a Peer" subtitle="Enter any GitHub username to compare side-by-side">
        <div className="flex gap-3">
          <div className="flex-1 flex items-center gap-2.5 rounded-lg px-4 py-2.5 border transition-all focus-within:border-blue-500/40"
            style={{ background: "var(--bg-input)", borderColor: "var(--border)" }}>
            <Search size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
            <input
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="@github-username — e.g. @linus or @torvalds"
              className="flex-1 bg-transparent outline-none"
              style={{ fontSize: 13, color: "var(--text-base)", letterSpacing: "-0.01em" }}
            />
          </div>
          <button onClick={handleSearch} disabled={loading || !inputVal.trim()}
            className="px-6 py-2.5 rounded-lg font-semibold transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-110"
            style={{ background: "var(--accent)", color: "#fff", fontSize: 13 }}>
            {loading && <Loader2 size={13} className="animate-spin-slow" />}
            {loading ? "Loading…" : "Compare →"}
          </button>
        </div>
        {error && (
          <div className="mt-3 flex items-center gap-2.5 rounded-lg px-4 py-3 border"
            style={{ background: "rgba(239,68,68,0.05)", borderColor: "rgba(239,68,68,0.15)", color: "#FCA5A5", fontSize: 12.5 }}>
            <AlertCircle size={14} style={{ flexShrink: 0 }} />
            {error}
          </div>
        )}
      </SectionCard>

      {loading && <SkeletonCard />}

      {B && !loading && (
        <>
          {/* Winner banner */}
          {winner && (
            <div style={{
              background: "linear-gradient(135deg, rgba(16,185,129,0.08), rgba(59,130,246,0.06))",
              border: "1px solid rgba(16,185,129,0.20)",
              borderRadius: 14,
              padding: "14px 24px",
              display: "flex", alignItems: "center", gap: 10,
            }}>
              <span style={{ fontSize: 20 }}>🏆</span>
              <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-base)" }}>
                <span style={{ color: "#10B981" }}>@{winner}</span>
                {" "} leads overall across 6 dimensions
              </p>
            </div>
          )}

          {/* Profile cards */}
          <div className="grid grid-cols-2 gap-6">
            {[{ p: A, label: "You", isYou: true }, { p: B, label: "Peer", isYou: false }].map(({ p, label, isYou }) => (
              <div key={label} className="card rounded-[14px] p-6 flex flex-col items-center gap-4 text-center"
                style={{
                  borderColor: isYou ? "rgba(59,130,246,0.30)" : "var(--border-card)",
                  background: isYou ? "rgba(59,130,246,0.04)" : "var(--bg-surface)",
                  boxShadow: isYou ? "0 0 0 1px rgba(59,130,246,0.08)" : undefined,
                }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <div style={{
                  padding: "2.5px", borderRadius: "50%",
                  background: isYou
                    ? "linear-gradient(135deg, #3B82F6, #10B981)"
                    : "linear-gradient(135deg, #52525B, #3F3F46)",
                }}>
                  <img src={p.user.avatar_url} alt={p.user.login}
                    className="w-16 h-16 rounded-full object-cover block"
                    style={{ border: "2px solid var(--bg-surface)" }} />
                </div>
                <div>
                  <p style={{ fontWeight: 800, color: "var(--text-base)", fontSize: 15, letterSpacing: "-0.02em" }}>
                    @{p.user.login}
                  </p>
                  {p.user.name && (
                    <p style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 2 }}>{p.user.name}</p>
                  )}
                  <span className={cn("text-[10px] font-black border rounded px-2 py-0.5 mt-2 inline-block", tierColor(p.tier))}>
                    Tier {p.tier}
                  </span>
                </div>
                <div style={{ display: "flex", gap: 10, fontSize: 11, color: "var(--text-secondary)" }}>
                  <span><strong style={{ color: "var(--text-base)", fontWeight: 700 }}>{formatNumber(p.user.public_repos)}</strong> repos</span>
                  <span><strong style={{ color: "var(--text-base)", fontWeight: 700 }}>{formatNumber(p.user.followers)}</strong> followers</span>
                </div>
                <span style={{
                  fontSize: 11.5, fontWeight: 700, padding: "4px 16px", borderRadius: 999,
                  background: isYou ? "var(--accent)" : "rgba(255,255,255,0.06)",
                  color: isYou ? "#fff" : "var(--text-secondary)",
                }}>
                  {label}
                </span>
              </div>
            ))}
          </div>

          {/* Radar */}
          <SectionCard title="Skill Radar" subtitle="Normalized across 6 dimensions">
            <ChartWrapper height={290}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.06)" />
                  <PolarAngleAxis
                    dataKey="metric"
                    tick={{ fontSize: 11.5, fill: "#71717A", fontFamily: "Inter, sans-serif" }}
                  />
                  <Radar name={`@${A.user.login}`} dataKey="you"
                    stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.15} strokeWidth={2.5} dot={false} />
                  <Radar name={`@${B.user.login}`} dataKey="peer"
                    stroke="#10B981" fill="#10B981" fillOpacity={0.10} strokeWidth={2} dot={false} />
                  <Tooltip
                    content={({ active, payload, label }) =>
                      active && payload?.length ? (
                        <div style={{
                          background: "#09090B", border: "1px solid rgba(255,255,255,0.12)",
                          borderRadius: 8, padding: "9px 13px", fontSize: 12,
                          boxShadow: "0 20px 48px rgba(0,0,0,0.8)",
                        }}>
                          <p style={{ color: "#52525B", marginBottom: 8, fontWeight: 600, fontSize: 11 }}>{label}</p>
                          {payload.map((p: any) => (
                            <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                              <span style={{ width: 8, height: 8, borderRadius: "50%", background: p.stroke, display: "inline-block" }} />
                              <span style={{ color: "#A1A1AA" }}>{p.name}</span>
                              <span style={{ color: p.stroke, fontWeight: 700, marginLeft: "auto" }}>{p.value}</span>
                            </div>
                          ))}
                        </div>
                      ) : null
                    }
                  />
                </RadarChart>
              </ResponsiveContainer>
            </ChartWrapper>
            <div className="flex items-center justify-center gap-6 mt-3 pt-4 border-t" style={{ borderColor: "var(--border-card)" }}>
              <LegendLine color="#3B82F6" label={`@${A.user.login}`} />
              <LegendLine color="#10B981" label={`@${B.user.login}`} />
            </div>
          </SectionCard>

          {/* Head-to-head */}
          <SectionCard title="Head-to-Head" subtitle="Key metrics side by side">
            <div className="grid grid-cols-3 pb-3 mb-1 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: "#3B82F6" }}>@{A.user.login}</span>
              <span style={{ fontSize: 10.5, color: "var(--text-muted)", textAlign: "center", textTransform: "uppercase", letterSpacing: "0.08em" }}>Metric</span>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: "#10B981", textAlign: "right" }}>@{B.user.login}</span>
            </div>
            <StatRow label="Public Repos"  a={A.user.public_repos}             b={B.user.public_repos}             aWins={A.user.public_repos >= B.user.public_repos} />
            <StatRow label="Total Stars"   a={aTotalStars}                      b={bTotalStars}                      aWins={aTotalStars >= bTotalStars} />
            <StatRow label="Followers"     a={A.user.followers}                 b={B.user.followers}                 aWins={A.user.followers >= B.user.followers} />
            <StatRow label="Commits Est."  a={`${formatNumber(A.totalCommits)}+`} b={`${formatNumber(B.totalCommits)}+`} aWins={A.totalCommits >= B.totalCommits} />
            <StatRow label="Percentile"    a={`${A.percentile}%`}               b={`${B.percentile}%`}               aWins={A.percentile >= B.percentile} />
            <StatRow label="Streak"        a={`${A.commitStreak}d`}             b={`${B.commitStreak}d`}             aWins={A.commitStreak >= B.commitStreak} />
            <StatRow label="Dev Tier"      a={`Tier ${A.tier}`}                 b={`Tier ${B.tier}`}                 aWins={["S+","S","A+","A","B","C"].indexOf(A.tier) <= ["S+","S","A+","A","B","C"].indexOf(B.tier)} />
          </SectionCard>
        </>
      )}

      {!B && !loading && (
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", padding: "80px 0", textAlign: "center",
          gap: 12,
        }}>
          <div style={{
            width: 56, height: 56, border: "1px solid var(--border-card)", borderRadius: 16,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "rgba(255,255,255,0.02)",
          }}>
            <Users size={24} style={{ color: "var(--text-muted)" }} />
          </div>
          <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text-secondary)" }}>
            No peer selected yet
          </p>
          <p style={{ fontSize: 12, color: "var(--text-muted)", maxWidth: 300 }}>
            Search for a GitHub username above to start comparing side-by-side
          </p>
        </div>
      )}
    </div>
  );
}

function LegendLine({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11.5, color: "var(--text-secondary)" }}>
      <span style={{ width: 24, height: 2, borderRadius: 1, background: color, display: "inline-block" }} />
      {label}
    </span>
  );
}
