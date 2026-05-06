"use client";

export function SkeletonCard({
  rows = 3,
  height = "h-32",
  children,
}: {
  rows?: number;
  height?: string;
  children?: React.ReactNode;
}) {
  if (children) {
    return (
      <div className="rounded-[14px] border p-6 space-y-3"
        style={{ background: "var(--bg-surface)", borderColor: "var(--border-card)" }}>
        {children}
      </div>
    );
  }
  return (
    <div className="rounded-[14px] border p-6 space-y-4"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-card)" }}>
      <div className="skeleton h-4 w-1/3 rounded" />
      <div className={`skeleton ${height} w-full rounded-lg`} />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-3 rounded" style={{ width: `${72 + i * 8}%` }} />
      ))}
    </div>
  );
}

export function SkeletonHero() {
  return (
    <div className="rounded-[14px] border p-6"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-card)" }}>
      <div className="flex items-center gap-6 mb-7">
        <div className="skeleton w-[76px] h-[76px] rounded-full flex-shrink-0" />
        <div className="space-y-2.5 flex-1">
          <div className="skeleton h-6 w-44 rounded" />
          <div className="skeleton h-3.5 w-60 rounded" />
          <div className="flex gap-2 pt-1">
            {[80,60,70,55].map((w,i) => (
              <div key={i} className="skeleton h-5 rounded-full" style={{ width: w }} />
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-4 pt-5 border-t" style={{ borderColor: "var(--border-card)" }}>
        {[0,1,2,3].map((i) => (
          <div key={i} className="space-y-2">
            <div className="skeleton h-7 w-24 rounded" />
            <div className="skeleton h-3 w-20 rounded" />
            <div className="skeleton h-2.5 w-16 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonRow({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-px">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-6 py-3.5">
          <div className="skeleton w-8 h-8 rounded-lg flex-shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="skeleton h-3 w-1/2 rounded" />
            <div className="skeleton h-2.5 w-3/4 rounded" />
          </div>
          <div className="skeleton h-5 w-16 rounded-full flex-shrink-0" />
        </div>
      ))}
    </div>
  );
}
