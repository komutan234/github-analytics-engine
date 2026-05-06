"use client";

import { useMemo, useState } from "react";
import type { DeveloperProfile } from "@/types/github";
import { scoreRepo } from "@/lib/githubService";
import { SectionCard } from "@/components/shared/SectionCard";
import { ChartWrapper } from "@/components/shared/ChartWrapper";
import { cn, complexityColor, formatNumber, timeAgo } from "@/lib/utils";
import { Star, GitFork, ExternalLink, ChevronUp, ChevronDown, Search, GitBranch } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

type SortKey = "impactScore" | "stargazers_count" | "forks_count" | "pushed_at";
type SortDir = "asc" | "desc";

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3B82F6", JavaScript: "#F59E0B", Python: "#2DD4BF",
  Rust: "#F97316", Go: "#06B6D4", "C++": "#EC4899", Java: "#EF4444",
  C: "#8B5CF6", Ruby: "#DC2626", Shell: "#84CC16",
};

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
      <p style={{ color: "#52525B", marginBottom: 8, fontSize: 11, fontWeight: 600 }}>{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: p.fill === "url(#impactGrad)" ? "#3B82F6" : "#F59E0B", display: "inline-block" }} />
          <span style={{ color: "#A1A1AA" }}>{p.name === "impact" ? "Impact Score" : "Stars"}</span>
          <span style={{ color: p.fill === "url(#impactGrad)" ? "#3B82F6" : "#F59E0B", fontWeight: 700, marginLeft: "auto" }}>
            {p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export function RepositoryAnalyticsView({ profile }: { profile: DeveloperProfile }) {
  const { repos } = profile;
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("impactScore");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [showForks, setShowForks] = useState(false);

  const scored = useMemo(
    () => repos.filter((r) => showForks || !r.fork).map(scoreRepo),
    [repos, showForks]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return scored
      .filter((r) => r.name.toLowerCase().includes(q) || (r.description ?? "").toLowerCase().includes(q))
      .sort((a, b) => {
        const av = (a[sortKey] as any) ?? 0;
        const bv = (b[sortKey] as any) ?? 0;
        if (typeof av === "string") return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
        return sortDir === "asc" ? av - bv : bv - av;
      });
  }, [scored, search, sortKey, sortDir]);

  const topImpact = filtered.slice(0, 8).map((r) => ({
    name: r.name.length > 14 ? r.name.slice(0, 14) + "…" : r.name,
    impact: r.impactScore,
    stars: r.stargazers_count,
    lang: r.language,
  }));

  function toggleSort(key: SortKey) {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  }

  return (
    <div className="space-y-6">
      {/* Impact bar chart */}
      <SectionCard
        title="Repository Impact Scores"
        subtitle="Top 8 · Composite score (stars × 3 + forks × 2 + issues + topics)"
        action={
          <div className="flex items-center gap-4" style={{ fontSize: 11, color: "var(--text-secondary)" }}>
            <span className="flex items-center gap-1.5">
              <span style={{ width: 8, height: 8, borderRadius: 2, background: "#3B82F6", display: "inline-block" }} />
              Impact
            </span>
            <span className="flex items-center gap-1.5">
              <span style={{ width: 8, height: 8, borderRadius: 2, background: "#F59E0B", display: "inline-block" }} />
              Stars
            </span>
          </div>
        }
      >
        <ChartWrapper height={195}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topImpact} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
              <defs>
                <linearGradient id="impactGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#3B82F6" stopOpacity={1} />
                  <stop offset="100%" stopColor="#1D4ED8" stopOpacity={0.8} />
                </linearGradient>
                <linearGradient id="starsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#F59E0B" stopOpacity={1} />
                  <stop offset="100%" stopColor="#D97706" stopOpacity={0.8} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: "#52525B" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10.5, fill: "#52525B" }} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.025)" }} />
              <Bar dataKey="impact" fill="url(#impactGrad)" radius={[5, 5, 0, 0]} maxBarSize={26} />
              <Bar dataKey="stars"  fill="url(#starsGrad)"  radius={[5, 5, 0, 0]} maxBarSize={26} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </SectionCard>

      {/* Controls */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 rounded-lg px-3.5 py-2.5 border flex-1 min-w-[200px] max-w-xs transition-all focus-within:border-blue-500/40"
          style={{ background: "var(--bg-input)", borderColor: "var(--border)" }}>
          <Search size={13} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search repositories…"
            className="flex-1 bg-transparent outline-none"
            style={{ fontSize: 13, color: "var(--text-base)" }}
          />
        </div>
        <label className="flex items-center gap-2 cursor-pointer" style={{ fontSize: 12, color: "var(--text-secondary)" }}>
          <input type="checkbox" checked={showForks} onChange={(e) => setShowForks(e.target.checked)} className="accent-blue-500 rounded" />
          Include forks
        </label>
        <span style={{ fontSize: 11, color: "var(--text-muted)", marginLeft: "auto", fontVariantNumeric: "tabular-nums" }}>
          {filtered.length} repositories
        </span>
      </div>

      {/* Table */}
      <SectionCard title="All Repositories" subtitle="Sorted by impact score" noPad>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-card)" }}>
                {[
                  { label: "Repository",   key: null },
                  { label: "Language",     key: null },
                  { label: "Tech Stack",   key: null },
                  { label: "Complexity",   key: null },
                  { label: "Impact Score", key: "impactScore" as SortKey },
                  { label: "Stars",        key: "stargazers_count" as SortKey },
                  { label: "Forks",        key: "forks_count" as SortKey },
                  { label: "Last Push",    key: "pushed_at" as SortKey },
                  { label: "",             key: null },
                ].map((col, i) => (
                  <th key={i}
                    onClick={() => col.key && toggleSort(col.key)}
                    style={{
                      textAlign: "left", padding: "12px 20px",
                      fontSize: 10.5, fontWeight: 700,
                      textTransform: "uppercase", letterSpacing: "0.08em",
                      color: col.key && col.key === sortKey ? "var(--accent)" : "var(--text-muted)",
                      cursor: col.key ? "pointer" : "default",
                      userSelect: "none",
                      whiteSpace: "nowrap",
                    }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      {col.label}
                      {col.key && col.key === sortKey && (
                        sortDir === "asc"
                          ? <ChevronUp size={10} style={{ color: "var(--accent)" }} />
                          : <ChevronDown size={10} style={{ color: "var(--accent)" }} />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 30).map((repo) => (
                <tr
                  key={repo.id}
                  style={{ borderBottom: "1px solid var(--border-card)" }}
                  className="hover:bg-white/[0.02] transition-colors group"
                >
                  <td style={{ padding: "13px 20px", maxWidth: 200 }}>
                    <p style={{ fontWeight: 600, color: "var(--text-base)", letterSpacing: "-0.01em" }}>
                      {repo.name}
                    </p>
                    {repo.description && (
                      <p style={{
                        fontSize: 11, color: "var(--text-secondary)", marginTop: 2,
                        maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                      }}>
                        {repo.description}
                      </p>
                    )}
                  </td>
                  <td style={{ padding: "13px 20px" }}>
                    {repo.language && (
                      <span style={{
                        fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 4,
                        color: LANG_COLORS[repo.language] ?? "#6B7280",
                        background: `${LANG_COLORS[repo.language] ?? "#6B7280"}18`,
                        border: `1px solid ${LANG_COLORS[repo.language] ?? "#6B7280"}28`,
                        whiteSpace: "nowrap",
                      }}>
                        {repo.language}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: "13px 20px" }}>
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                      {repo.techStack.slice(1, 3).map((t) => (
                        <span key={t} style={{
                          fontSize: 9.5, padding: "2px 6px", borderRadius: 3,
                          background: "rgba(255,255,255,0.05)",
                          color: "var(--text-muted)",
                          border: "1px solid var(--border-card)",
                        }}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td style={{ padding: "13px 20px" }}>
                    <span className={cn("text-[10px] font-semibold border rounded px-1.5 py-0.5", complexityColor(repo.complexityLabel))}>
                      {repo.complexityLabel}
                    </span>
                  </td>
                  <td style={{ padding: "13px 20px" }}>
                    <span style={{
                      fontWeight: 800, color: "var(--text-base)",
                      fontVariantNumeric: "tabular-nums", fontSize: 13.5,
                      letterSpacing: "-0.02em",
                    }}>
                      {repo.impactScore}
                    </span>
                  </td>
                  <td style={{ padding: "13px 20px" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 4, color: "#F59E0B", fontSize: 12 }}>
                      <Star size={10} fill="currentColor" />
                      {formatNumber(repo.stargazers_count)}
                    </span>
                  </td>
                  <td style={{ padding: "13px 20px" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--text-secondary)", fontSize: 12 }}>
                      <GitFork size={10} />
                      {formatNumber(repo.forks_count)}
                    </span>
                  </td>
                  <td style={{ padding: "13px 20px", color: "var(--text-muted)", fontSize: 11 }}>
                    {repo.pushed_at ? timeAgo(repo.pushed_at) : "–"}
                  </td>
                  <td style={{ padding: "13px 20px" }}>
                    <a href={repo.html_url} target="_blank" rel="noopener noreferrer"
                      style={{ color: "var(--text-muted)", transition: "color 0.15s" }}
                      className="hover:text-white group-hover:opacity-100 opacity-50">
                      <ExternalLink size={13} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length > 30 && (
            <p style={{
              textAlign: "center", fontSize: 11, color: "var(--text-muted)",
              padding: "14px 0", borderTop: "1px solid var(--border-card)",
            }}>
              Showing 30 of {filtered.length} — use search to narrow results
            </p>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
