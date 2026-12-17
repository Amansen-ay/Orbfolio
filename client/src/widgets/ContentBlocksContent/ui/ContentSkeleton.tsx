import { Skeleton } from "@/shared/ui/Skeleton";

/** Block rows while the list loads, shaped like BlockRow. */
export function BlockRowsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading blocks" className="divide-y divide-zinc-100">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-3 px-4 py-3">
          <Skeleton className="h-11 w-16 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-3.5" style={{ width: `${28 + index * 9}%` }} />
            <Skeleton className="h-3" style={{ width: `${50 - index * 6}%` }} />
          </div>
          <Skeleton className="h-5 w-9 rounded-full" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
        </div>
      ))}
    </div>
  );
}

/** The page-order preview while loading: link rows with block cards between them. */
export function BlockPreviewSkeleton() {
  return (
    <div aria-hidden className="space-y-3">
      <Skeleton className="h-11 w-full rounded-xl" />
      <Skeleton className="h-11 w-full rounded-xl" />
      <Skeleton className="aspect-video w-full rounded-xl" />
      <Skeleton className="h-11 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
    </div>
  );
}
