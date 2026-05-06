"use client";

/**
 * ChartWrapper — defers chart rendering until the DOM has settled.
 * Fixes Recharts "width(-1) and height(-1)" error that occurs when
 * ResponsiveContainer renders before the containing div has a computed layout.
 */

import { useState, useEffect, useRef } from "react";

interface ChartWrapperProps {
  children: React.ReactNode;
  height?: number;
  className?: string;
}

export function ChartWrapper({ children, height = 220, className }: ChartWrapperProps) {
  const [mounted, setMounted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Short double-rAF to guarantee layout has flushed before Recharts measures
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setMounted(true));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      ref={ref}
      style={{ width: "100%", height, minHeight: height }}
      className={className}
    >
      {mounted ? children : null}
    </div>
  );
}
