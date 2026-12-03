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
          <Skeleton onSurface className="h-11 w-40 rounded-full" />
          <Skeleton onSurface className="h-11 w-28 rounded-full" />
        </div>
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        {[0, 1].map((card) => (
          <section key={card} className="rounded-2xl border border-card-border bg-card p-7">
            <Skeleton className="h-3 w-28 rounded-full" />
            <Skeleton className="mt-4 h-12 w-48 rounded-lg" />
            <Skeleton className="mt-4 h-3 w-64 rounded-full" />
            <div className="mt-7 grid grid-cols-3 gap-4 border-t border-divider pt-5">
              {[0, 1, 2].map((item) => (
                <div key={item}>
                  <Skeleton className="h-3 w-20 rounded-full" />
                  <Skeleton className="mt-2 h-4 w-24 rounded-full" />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7">
        <Skeleton className="h-8 w-32 rounded-lg" />
        <Skeleton className="mt-2 h-3 w-80 rounded-full" />
        <div className="mt-5 flex gap-2">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-9 w-24 rounded-full" />
          ))}
        </div>
        <div className="mt-5 overflow-x-auto">
          <div className="min-w-[640px]">
            <SkeletonRows columns="64px 150px minmax(0,1fr) 120px 120px 44px" rows={6} />
          </div>
        </div>
      </section>
    </SkeletonPage>
  );
}
