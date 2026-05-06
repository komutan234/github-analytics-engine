"use client";

import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string | number;
  delta?: string;
  positive?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

export function MetricCard({ label, value, delta, positive = true, icon, className }: MetricCardProps) {
  return (
    <div className={cn("card animate-fade-up rounded-[14px] p-6 flex flex-col gap-3 group", className)}>
      <div className="flex items-center justify-between">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.1em]"
          style={{ color: "var(--text-muted)", letterSpacing: "0.09em" }}>
          {label}
        </p>
        {icon && (
          <div className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
            style={{
              background: "rgba(59,130,246,0.08)",
              border: "1px solid rgba(59,130,246,0.15)",
              color: "var(--accent)",
            }}>
            {icon}
          </div>
        )}
      </div>

      <p className="text-[28px] font-black leading-none metric-value"
        style={{ color: "var(--text-base)", letterSpacing: "-0.04em" }}>
        {value}
      </p>

      {delta && (
        <p className="text-[11.5px] font-semibold"
          style={{ color: positive ? "#10B981" : "#EF4444" }}>
          {delta}
        </p>
      )}
    </div>
  );
}
