import { Skeleton, SkeletonPage, SkeletonRows } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonPage>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-2">
          <Skeleton onSurface className="h-3 w-40 rounded-full" />
          <Skeleton onSurface className="h-11 w-64 rounded-lg" />
          <Skeleton onSurface className="h-3 w-56 rounded-full" />
        </div>
        <div className="flex gap-3">
          <Skeleton onSurface className="size-11 rounded-full" />
          <Skeleton onSurface className="h-11 w-24 rounded-full" />
          <Skeleton onSurface className="h-11 w-36 rounded-full" />
        </div>
      </header>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-6">
        <section className="rounded-2xl border border-card-border bg-card p-7">
          <Skeleton className="h-3 w-28 rounded-full" />
          <Skeleton className="mt-4 h-12 w-20 rounded-lg" />
          <Skeleton className="mt-4 h-3 w-64 rounded-full" />
        </section>
        <section className="rounded-2xl border border-card-border bg-card p-7">
          <Skeleton className="h-8 w-44 rounded-lg" />
          <div className="mt-6 grid grid-cols-2 gap-5">
            {[0, 1, 2, 3].map((item) => (
              <div key={item}>
                <Skeleton className="h-3 w-20 rounded-full" />
                <Skeleton className="mt-2 h-5 w-28 rounded-full" />
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-card-border bg-card p-7">
          <Skeleton className="h-8 w-32 rounded-lg" />
          {[0, 1, 2].map((item) => (
            <div key={item} className="mt-5">
              <Skeleton className="h-3 w-28 rounded-full" />
              <Skeleton className="mt-2 h-5 w-36 rounded-full" />
            </div>
          ))}
        </section>
      </div>
      <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7">
        <Skeleton className="h-8 w-40 rounded-lg" />
        <Skeleton className="mt-2 h-3 w-80 rounded-full" />
        <div className="mt-5 overflow-x-auto">
          <div className="min-w-[640px]">
            <SkeletonRows columns="64px 170px minmax(0,1fr) 90px 90px" rows={6} />
          </div>
        </div>
      </section>
    </SkeletonPage>
  );
}
