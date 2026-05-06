"use client";

import { useState, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { DashboardView } from "@/components/views/DashboardView";
import { GlobalRankingView } from "@/components/views/GlobalRankingView";
import { RepositoryAnalyticsView } from "@/components/views/RepositoryAnalyticsView";
import { CommitHistoryView } from "@/components/views/CommitHistoryView";
import { AIInsightsView } from "@/components/views/AIInsightsView";
import { PeerCompareView } from "@/components/views/PeerCompareView";
import { SkeletonCard, SkeletonHero, SkeletonRow } from "@/components/shared/SkeletonCard";
import { fetchDeveloperProfile } from "@/lib/githubService";
import type { DeveloperProfile, ViewId } from "@/types/github";
import { AlertCircle } from "lucide-react";

const DEFAULT_USER = "torvalds";

export default function Home() {
  const [username, setUsername] = useState(DEFAULT_USER);
  const [profile, setProfile] = useState<DeveloperProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<ViewId>("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);

  const loadProfile = useCallback(async (user: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDeveloperProfile(user);
      setProfile(data);
      setLastSynced(new Date());
    } catch (e: any) {
      setError(
        e?.message?.includes("404") || e?.message?.includes("422")
          ? `GitHub user "${user}" not found. Please check the username.`
          : `Failed to fetch data for "${user}". You may have hit the GitHub API rate limit (60 req/hr without a token). Try again in a minute.`
      );
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile(username);
  }, []);

  function handleSearch(newUsername: string) {
    if (newUsername === username && profile) return;
    setUsername(newUsername);
    loadProfile(newUsername);
  }

  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg-base)" }}>
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        profile={profile}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:ml-[240px] min-h-screen">
        <Header
          username={username}
          onSearch={handleSearch}
          loading={loading}
          onMobileMenuOpen={() => setMobileOpen(true)}
          lastSynced={lastSynced}
        />

        <main className="flex-1 p-5 lg:p-7 max-w-[1440px] w-full mx-auto">
          {/* Error state */}
          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-xl px-5 py-4 border" style={{ background:"rgba(239,68,68,0.04)", borderColor:"rgba(239,68,68,0.15)", color:"#FCA5A5" }}>
              <AlertCircle size={16} style={{ flexShrink:0, marginTop:1 }} />
              <div>
                <p style={{ fontWeight:600, fontSize:13, marginBottom:3 }}>Data Fetch Error</p>
                <p style={{ fontSize:12, color:"rgba(252,165,165,0.8)" }}>{error}</p>
              </div>
            </div>
          )}

          {/* Loading skeleton */}
          {loading && (
            <div className="space-y-6">
              <SkeletonHero />
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
                {[0,1,2,3].map((i) => <SkeletonCard key={i} rows={1} height="h-14" />)}
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2"><SkeletonCard height="h-44" /></div>
                <SkeletonCard height="h-44" />
              </div>
              <SkeletonCard height="h-24" rows={0} />
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <SkeletonCard><SkeletonRow count={5} /></SkeletonCard>
                <SkeletonCard><SkeletonRow count={5} /></SkeletonCard>
              </div>
            </div>
          )}

          {/* Views */}
          {!loading && profile && (
            <>
              {activeView === "dashboard"    && <DashboardView profile={profile} />}
              {activeView === "ranking"      && <GlobalRankingView profile={profile} />}
              {activeView === "repositories" && <RepositoryAnalyticsView profile={profile} />}
              {activeView === "commits"      && <CommitHistoryView profile={profile} />}
              {activeView === "insights"     && <AIInsightsView profile={profile} />}
              {activeView === "compare"      && <PeerCompareView profile={profile} />}
            </>
          )}

          {/* Footer */}
          {!loading && (
            <footer className="mt-14 pt-5 border-t text-center" style={{ borderColor:"var(--border-card)" }}>
              <p style={{ fontSize:11, color:"var(--text-muted)", letterSpacing:"0.03em" }}>
                Powered by{" "}
                <span style={{ color:"var(--accent)", fontWeight:600 }}>Akınax Industries</span>
                {" · "}
                Data from the{" "}
                <a href="https://docs.github.com/en/rest" target="_blank" rel="noopener noreferrer"
                  style={{ color:"var(--accent)" }} className="hover:underline">
                  GitHub REST API
                </a>
                {" · "}
                Dev-Visualizer v2.0
              </p>
            </footer>
          )}
        </main>
      </div>
    </div>
  );
}
