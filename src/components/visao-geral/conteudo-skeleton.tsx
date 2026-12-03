import { Skeleton, SkeletonKpis } from "@/components/skeleton";

export function VisaoGeralConteudoSkeleton() {
  return (
    <>
      <section className="h-36 rounded-2xl border border-card-border bg-card p-7">
        <Skeleton className="h-3 w-32 rounded-full" />
        <Skeleton className="mt-4 h-10 w-52 rounded-lg" />
      </section>
      <SkeletonKpis />
      <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7">
        <Skeleton className="h-8 w-48 rounded-lg" />
        <div className="mt-8 flex h-52 items-end justify-around gap-4">
          {[44, 76, 58, 92, 68, 36, 84].map((height) => (
            <Skeleton key={height} className="w-full max-w-12 rounded-t-lg" style={{ height }} />
          ))}
        </div>
      </section>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(420px,1fr))] gap-6">
        {[0, 1].map((card) => (
          <section key={card} className="rounded-2xl border border-card-border bg-card p-7">
            <Skeleton className="h-8 w-40 rounded-lg" />
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="mt-5 flex items-center gap-3">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-32 rounded-full" />
                  <Skeleton className="h-3 w-20 rounded-full" />
                </div>
                <Skeleton className="h-3 w-20 rounded-full" />
              </div>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
