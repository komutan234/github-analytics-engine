"use client";

import { cn } from "@/lib/utils";

interface SectionCardProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  noPad?: boolean;
}

export function SectionCard({
  title, subtitle, action, children, className, noPad,
}: SectionCardProps) {
  return (
    <div
      className={cn(
        "card animate-fade-up rounded-[14px]",
        className
      )}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b"
        style={{ borderColor: "var(--border-card)" }}>
        <div className="flex flex-col gap-0.5">
          <p className="text-[13px] font-semibold tracking-tight"
            style={{ color: "var(--text-base)", letterSpacing: "-0.015em" }}>
            {title}
          </p>
          {subtitle && (
            <p className="text-[11.5px]" style={{ color: "var(--text-secondary)" }}>
              {subtitle}
            </p>
          )}
        </div>
        {action && (
          <div className="flex-shrink-0">{action}</div>
        )}
      </div>

      {/* Card Body */}
      <div className={cn(!noPad && "p-6")}>{children}</div>
    </div>
  );
}
