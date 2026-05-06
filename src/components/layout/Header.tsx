"use client";

import { useState, useRef } from "react";
import { Search, Bell, Menu, Loader2, RefreshCw, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface HeaderProps {
  username: string;
  onSearch: (username: string) => void;
  loading: boolean;
  onMobileMenuOpen: () => void;
  lastSynced: Date | null;
}

export function Header({ username, onSearch, loading, onMobileMenuOpen, lastSynced }: HeaderProps) {
  const [input, setInput] = useState(username);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = input.trim().replace(/^@/, "");
    if (val) onSearch(val);
  };

  const handleShare = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const syncLabel = lastSynced
    ? `Synced ${Math.floor((Date.now() - lastSynced.getTime()) / 1000)}s ago`
    : "Not synced";

  return (
    <header
      className="sticky top-0 z-30 h-[60px] flex items-center justify-between px-5 gap-4 glass border-b"
      style={{ borderColor: "var(--border-card)" }}
    >
      {/* Mobile menu */}
      <button
        onClick={onMobileMenuOpen}
        className="lg:hidden p-2 rounded-lg transition-colors hover:bg-white/[0.05]"
        style={{ color: "var(--text-secondary)" }}
      >
        <Menu size={16} />
      </button>

      {/* Title */}
      <div className="hidden lg:flex flex-col justify-center" style={{ minWidth: 140 }}>
        <p className="text-[13.5px] font-semibold leading-none"
          style={{ color: "var(--text-base)", letterSpacing: "-0.02em" }}>
          Developer Intelligence
        </p>
        <div className="flex items-center gap-1.5 mt-1">
          {loading ? (
            <Loader2 size={9} className="animate-spin-slow" style={{ color: "var(--accent)" }} />
          ) : (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"
              style={{ boxShadow: "0 0 6px rgba(16,185,129,0.6)", animation: "pulse-dot 2.5s ease-in-out infinite" }} />
          )}
          <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
            {loading ? "Fetching real-time data…" : syncLabel}
          </p>
        </div>
      </div>

      {/* Global Search */}
      <form onSubmit={handleSubmit} className="flex-1 max-w-[380px] mx-auto lg:mx-0">
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-full px-4 py-2 border transition-all duration-200",
          )}
          style={{
            background: focused ? "rgba(9,9,11,0.95)" : "var(--bg-input)",
            borderColor: focused ? "var(--border-accent)" : "var(--border)",
            boxShadow: focused ? "0 0 0 3px rgba(59,130,246,0.12)" : undefined,
          }}
        >
          <Search size={13} style={{ color: focused ? "var(--accent)" : "var(--text-muted)", flexShrink: 0, transition: "color 0.2s" }} />
          <input
            ref={inputRef}
            id="global-search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Search for developers or repositories..."
            className="flex-1 bg-transparent text-[13px] outline-none"
            style={{ color: "var(--text-base)", letterSpacing: "-0.01em" }}
            autoComplete="off"
          />
          {loading ? (
            <Loader2 size={12} className="animate-spin-slow flex-shrink-0" style={{ color: "var(--accent)" }} />
          ) : (
            <button
              type="submit"
              id="search-submit-btn"
              className="text-[10.5px] font-bold px-2.5 py-1 rounded-full flex-shrink-0 transition-all hover:brightness-110 active:scale-95"
              style={{ background: "var(--accent)", color: "#fff" }}
            >
              Go
            </button>
          )}
        </div>
      </form>

      {/* Right controls */}
      <div className="flex items-center gap-1.5">
        {/* Share */}
        <IconButton onClick={handleShare} title="Share" id="share-btn">
          <Share2 size={13} />
        </IconButton>

        {/* Refresh */}
        <IconButton
          onClick={() => onSearch(username)}
          disabled={loading}
          title="Refresh"
          id="refresh-btn"
        >
          <RefreshCw size={13} className={loading ? "animate-spin-slow" : ""} />
        </IconButton>

        {/* Notifications */}
        <IconButton title="Notifications" className="relative" id="notif-btn">
          <Bell size={13} />
          <span
            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
            style={{ background: "var(--accent)", boxShadow: "0 0 6px var(--accent-glow)" }}
          />
        </IconButton>
      </div>
    </header>
  );
}

function IconButton({
  children, onClick, disabled, title, className, id,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
  className?: string;
  id?: string;
}) {
  return (
    <button
      id={id}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        "relative w-8 h-8 rounded-lg border flex items-center justify-center transition-all",
        "hover:bg-white/[0.06] hover:border-white/[0.12] disabled:opacity-40 disabled:cursor-not-allowed",
        "active:scale-95",
        className
      )}
      style={{
        background: "var(--bg-overlay)",
        borderColor: "var(--border)",
        color: "var(--text-secondary)",
      }}
    >
      {children}
    </button>
  );
}
