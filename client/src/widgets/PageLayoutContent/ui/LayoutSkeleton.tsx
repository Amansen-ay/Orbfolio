import { Skeleton, SkeletonPage } from "@/shared/ui/Skeleton";

/** The page editor while links and blocks load: header, the page list and the device preview. */
export function LayoutSkeleton() {
  return (
    <SkeletonPage label="Loading page editor" className="mx-auto flex max-w-[1320px] flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-9 w-24 rounded-lg" />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
        <div className="rounded-xl border border-zinc-200 bg-white">
          <div className="space-y-2 border-b border-zinc-100 px-5 py-4">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-64" />
          </div>
          <div className="space-y-2 p-4">
            {Array.from({ length: 7 }, (_, index) => (
              <div key={index} className="flex items-center gap-3 rounded-lg border border-zinc-100 p-2">
                <Skeleton className="h-8 w-5" />
                <Skeleton className="h-11 w-16 rounded-lg" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5" style={{ width: `${30 + ((index * 13) % 35)}%` }} />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-5 w-9 rounded-full" />
                <Skeleton className="h-8 w-8" />
                <Skeleton className="h-8 w-8" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-40" />
            </div>
            <Skeleton className="h-8 w-20 rounded-lg" />
          </div>
          <div className="flex h-[min(640px,calc(100dvh-12rem))] min-h-[420px] items-center justify-center p-4">
            <Skeleton className="h-full w-[52%] rounded-[36px]" />
          </div>
        </div>
      </div>
    </SkeletonPage>
  );
}
