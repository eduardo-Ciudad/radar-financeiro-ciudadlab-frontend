import { Skeleton, SkeletonHeader, SkeletonKpis, SkeletonPage, SkeletonRows } from "@/components/skeleton";

function SkeletonGroup({ rows }: { rows: number }) {
  return (
    <div className="mt-5">
      <Skeleton onSurface className="h-11 w-full rounded-none" />
      <SkeletonRows rows={rows} columns="92px minmax(0,1fr) 150px 130px 170px" />
    </div>
  );
}

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader withAction withSubtitle />
      <SkeletonKpis />
      <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton onSurface className="h-11 w-[360px] rounded-full" />
          <Skeleton onSurface className="h-11 w-full rounded-full md:w-[280px]" />
        </div>
        <SkeletonGroup rows={2} />
        <SkeletonGroup rows={3} />
      </section>
    </SkeletonPage>
  );
}
