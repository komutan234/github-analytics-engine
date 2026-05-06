"use client";

import { cn, tierColor } from "@/lib/utils";
import type { ViewId, DeveloperProfile } from "@/types/github";
import {
  LayoutDashboard, TrendingUp, GitBranch, Clock,
  Cpu, Users, Settings, ChevronRight, X,
} from "lucide-react";

const NAV: { id: ViewId; label: string; icon: React.ElementType; badge?: string }[] = [
  { id: "dashboard",    label: "Dashboard",            icon: LayoutDashboard },
  { id: "ranking",      label: "Global Ranking",       icon: TrendingUp },
  { id: "repositories", label: "Repository Analytics", icon: GitBranch },
  { id: "commits",      label: "Commit History",       icon: Clock },
  { id: "insights",     label: "AI Insights",          icon: Cpu, badge: "NEW" },
  { id: "compare",      label: "Peer Compare",         icon: Users },
];

interface SidebarProps {
  activeView: ViewId;
  onViewChange: (v: ViewId) => void;
  profile: DeveloperProfile | null;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({ activeView, onViewChange, profile, mobileOpen, onMobileClose }: SidebarProps) {
  const user = profile?.user;

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/70 z-40 lg:hidden backdrop-blur-sm"
          onClick={onMobileClose} />
      )}

      <aside className={cn(
        "fixed left-0 top-0 bottom-0 z-50 flex flex-col w-[240px]",
        "border-r transition-transform duration-300",
        mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
        style={{
          background: "var(--bg-elevated)",
          borderColor: "var(--border-card)",
        }}>

        {/* Logo */}
        <div className="flex items-center justify-between px-4 h-[58px] border-b flex-shrink-0"
          style={{ borderColor: "var(--border-card)" }}>
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="text-[11px] font-black tracking-[0.13em] uppercase"
              style={{ color: "var(--text-base)" }}>
              Dev-Visualizer
            </span>
          </div>
          <button onClick={onMobileClose}
            className="lg:hidden p-1.5 rounded-md transition-colors"
            style={{ color: "var(--text-secondary)" }}>
            <X size={15} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          <SectionLabel>Overview</SectionLabel>
          {NAV.slice(0, 4).map((item) => (
            <NavItemBtn key={item.id} item={item}
              active={activeView === item.id}
              onClick={() => { onViewChange(item.id); onMobileClose(); }} />
          ))}

          <SectionLabel className="mt-5">Intelligence</SectionLabel>
          {NAV.slice(4).map((item) => (
            <NavItemBtn key={item.id} item={item}
              active={activeView === item.id}
              onClick={() => { onViewChange(item.id); onMobileClose(); }} />
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t px-3 py-3 space-y-1 flex-shrink-0"
          style={{ borderColor: "var(--border-card)" }}>
          {user ? (
            <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] cursor-pointer transition-colors hover:bg-white/[0.04]">
              <div className="relative flex-shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={user.avatar_url} alt={user.login}
                  className="w-8 h-8 rounded-full object-cover"
                  style={{ border: "1.5px solid var(--border-accent)" }} />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2"
                  style={{ borderColor: "var(--bg-elevated)", animation: "pulse-dot 2.5s ease-in-out infinite" }} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-semibold truncate" style={{ color: "var(--text-base)", letterSpacing: "-0.01em" }}>
                  @{user.login}
                </p>
                {profile && (
                  <span className={cn("text-[9.5px] font-black border rounded px-1.5 py-px", tierColor(profile.tier))}>
                    Tier {profile.tier}
                  </span>
                )}
              </div>
              <ChevronRight size={13} style={{ color: "var(--text-muted)" }} className="flex-shrink-0" />
            </div>
          ) : (
            <div className="flex items-center gap-2.5 px-2.5 py-2">
              <div className="skeleton w-8 h-8 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <div className="skeleton h-3 w-24 rounded" />
                <div className="skeleton h-2.5 w-16 rounded" />
              </div>
            </div>
          )}

          <button className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[10px] text-[12.5px] font-medium transition-colors hover:bg-white/[0.04]"
            style={{ color: "var(--text-secondary)" }}>
            <Settings size={13} />
            Settings
          </button>

          <p className="text-[9.5px] text-center py-1 tracking-wide"
            style={{ color: "var(--text-muted)" }}>
            Powered by Akınax Industries
          </p>
        </div>
      </aside>
    </>
  );
}

function LogoMark() {
  return (
    <div className="w-[26px] h-[26px] flex-shrink-0">
      <svg viewBox="0 0 26 26" fill="none">
        <path d="M13 2L24 8.5V17.5L13 24L2 17.5V8.5L13 2Z"
          stroke="#3B82F6" strokeWidth="1.4" />
        <path d="M13 7L19 10.5V17.5L13 21L7 17.5V10.5L13 7Z"
          fill="#3B82F6" opacity=".18" />
        <circle cx="13" cy="13" r="2.5" fill="#3B82F6" />
      </svg>
    </div>
  );
}

function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("text-[9.5px] font-bold tracking-[0.12em] uppercase px-2.5 pb-1.5 pt-0.5", className)}
      style={{ color: "var(--text-muted)", letterSpacing: "0.1em" }}>
      {children}
    </p>
  );
}

function NavItemBtn({
  item, active, onClick,
}: { item: (typeof NAV)[0]; active: boolean; onClick: () => void }) {
  const Icon = item.icon;
  return (
    <button onClick={onClick}
      className={cn("nav-item w-full text-left", active && "active")}>
      <Icon size={14} className="flex-shrink-0 transition-colors" />
      <span className="flex-1 text-[12.5px]">{item.label}</span>
      {item.badge && (
        <span className="text-[8.5px] font-black tracking-widest rounded px-1.5 py-0.5"
          style={{ background: "rgba(16,185,129,0.10)", color: "#10B981", border: "1px solid rgba(16,185,129,0.20)" }}>
          {item.badge}
        </span>
      )}
      {active && (
        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0"
          style={{ background: "var(--accent)", boxShadow: "0 0 8px var(--accent-glow)" }} />
      )}
    </button>
  );
}
