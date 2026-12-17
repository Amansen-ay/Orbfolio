import { Skeleton, SkeletonPage } from "@/shared/ui/Skeleton";

function CardHeader({ action = true }: { action?: boolean }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="space-y-2">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-3 w-48" />
      </div>
      {action && <Skeleton className="h-10 w-40 rounded-xl" />}
    </div>
  );
}

/** Analytics report while it loads: stat tiles, the trend chart, top links and the two breakdowns. */
export function AnalyticsSkeleton() {
  return (
    <SkeletonPage label="Loading analytics" className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <Skeleton className="h-3.5 w-24" />
            </div>
            <Skeleton className="mt-4 h-8 w-20" />
            <div className="mt-3 flex items-center gap-2">
              <Skeleton className="h-5 w-12 rounded-full" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <CardHeader />
        {/* Chart: gridlines and a soft area where the line will be */}
        <div className="relative h-[240px]">
          {[0, 1, 2, 3, 4].map((line) => (
            <div key={line} className="absolute left-9 right-3 border-t border-zinc-100" style={{ top: 16 + line * 49 }} />
          ))}
          <Skeleton className="absolute bottom-7 left-9 right-3 h-[45%] rounded-none bg-zinc-100 [clip-path:polygon(0_70%,12%_55%,25%_62%,38%_35%,52%_48%,66%_20%,80%_38%,100%_10%,100%_100%,0_100%)]" />
          <div className="absolute bottom-0 left-9 right-3 flex justify-between">
            {[0, 1, 2, 3, 4, 5].map((label) => (
              <Skeleton key={label} className="h-3 w-10" />
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <CardHeader action={false} />
        <div className="divide-y divide-zinc-100">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center gap-4 py-3">
              <Skeleton className="h-3 w-4" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-36" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-1.5 w-[30%] rounded-full" />
              <Skeleton className="h-3.5 w-10" />
              <Skeleton className="h-3.5 w-12" />
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {[0, 1].map((card) => (
          <section key={card} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <CardHeader action={false} />
            <div className="space-y-4">
              {[0, 1, 2].map((row) => (
                <div key={row} className="space-y-2">
                  <div className="flex justify-between">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-3.5 w-14" />
                  </div>
                  <Skeleton className="h-1.5 rounded-full" style={{ width: `${90 - row * 25}%` }} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </SkeletonPage>
  );
}
