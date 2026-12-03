import type { CSSProperties, ReactNode } from "react";

type SkeletonProps = {
  className?: string;
  onSurface?: boolean;
  style?: CSSProperties;
};

export function Skeleton({ className = "", onSurface = false, style }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`${onSurface ? "skeleton-on-surface" : "skeleton"} ${className}`}
      style={style}
    />
  );
}

export function SkeletonPage({ children }: { children: ReactNode }) {
  return (
    <main
      className="mx-auto flex max-w-[1192px] flex-col gap-6 px-5 py-6 md:px-12 md:py-10"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Carregando…</span>
      {children}
    </main>
  );
}

export function SkeletonHeader({
  withAction = false,
  withSubtitle = false,
}: {
  withAction?: boolean;
  withSubtitle?: boolean;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-6">
      <div className="space-y-2">
        <Skeleton onSurface className="h-3 w-40 rounded-full" />
        <Skeleton onSurface className="h-11 w-64 rounded-lg" />
        {withSubtitle && <Skeleton onSurface className="h-3 w-56 rounded-full" />}
      </div>
      {withAction && <Skeleton onSurface className="h-11 w-36 rounded-full" />}
    </header>
  );
}

export function SkeletonKpis({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-2xl border border-card-border bg-card p-5">
          <Skeleton className="h-3 w-32 rounded-full" />
          <Skeleton className="mt-4 h-8 w-40 rounded-lg" />
          <Skeleton className="mt-3 h-3 w-44 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonFilterBar({ pills = 4 }: { pills?: number }) {
  const widths = ["w-[72px]", "w-[92px]", "w-[104px]", "w-[82px]"];
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-1 rounded-full bg-surface p-1">
        {Array.from({ length: pills }, (_, index) => (
          <Skeleton key={index} className={`h-9 rounded-full ${widths[index % widths.length]}`} />
        ))}
      </div>
      <Skeleton className="h-11 w-full rounded-full md:w-[280px]" />
    </div>
  );
}

const rowWidths = ["w-32", "w-24", "w-28", "w-16", "w-20", "w-28", "w-4"];

export function SkeletonRows({
  rows = 8,
  columns,
  delayed = false,
}: {
  rows?: number;
  columns: string;
  delayed?: boolean;
}) {
  return (
    <div className={delayed ? "skeleton-delayed" : undefined}>
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          className="grid min-h-[66px] items-center gap-4 border-t border-divider px-6"
          style={{ gridTemplateColumns: columns }}
        >
          {rowWidths.slice(0, columns.split(" ").length).map((width, column) => (
            <Skeleton
              key={column}
              className={`h-3.5 rounded-full ${width} ${column > 0 ? "justify-self-end" : ""}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonTableCard({
  rows = 8,
  columns,
  header = true,
  pills = 4,
}: {
  rows?: number;
  columns: string;
  header?: boolean;
  pills?: number;
}) {
  return (
    <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7">
      <SkeletonFilterBar pills={pills} />
      <div className="mt-5 overflow-x-auto">
        <div className="min-w-[760px]">
          {header && <div className="h-10 bg-[#faf8f4]" />}
          <SkeletonRows rows={rows} columns={columns} />
        </div>
      </div>
    </section>
  );
}
