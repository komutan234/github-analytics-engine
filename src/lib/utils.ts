import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}k`;
  return n.toString();
}

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days  = Math.floor(diff / 86_400_000);
  const months = Math.floor(days / 30);
  const years  = Math.floor(days / 365);
  if (mins < 1)    return "just now";
  if (mins < 60)   return `${mins}m ago`;
  if (hours < 24)  return `${hours}h ago`;
  if (days < 30)   return `${days}d ago`;
  if (months < 12) return `${months}mo ago`;
  return `${years}y ago`;
}

export function tierColor(tier: string): string {
  const map: Record<string, string> = {
    "S+": "text-amber-400 border-amber-400/30 bg-amber-400/10",
    "S":  "text-yellow-300 border-yellow-300/30 bg-yellow-300/10",
    "A+": "text-blue-400 border-blue-400/30 bg-blue-400/10",
    "A":  "text-cyan-400 border-cyan-400/30 bg-cyan-400/10",
    "B":  "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    "C":  "text-slate-400 border-slate-400/30 bg-slate-400/10",
  };
  return map[tier] ?? map["C"];
}

export function complexityColor(label: string): string {
  const map: Record<string, string> = {
    Critical: "text-red-400 bg-red-400/10 border-red-400/20",
    High:     "text-orange-400 bg-orange-400/10 border-orange-400/20",
    Medium:   "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    Low:      "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  };
  return map[label] ?? map["Low"];
}

export function truncate(str: string, n: number): string {
  return str.length > n ? str.slice(0, n) + "…" : str;
}
