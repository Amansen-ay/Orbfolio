import { Skeleton } from "@/shared/ui/Skeleton";

/** Greeting and page-link bar placeholders, shown until the account loads. */
export function DashboardHeaderSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading your account" className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-2">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-9 w-72 rounded-lg" />
        <Skeleton className="h-9 w-9 rounded-lg" />
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>
    </div>
  );
}
