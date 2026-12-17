import { Skeleton } from "@/shared/ui/Skeleton";
import { LINK_COLUMNS } from "../model/linkList";

/** Rows shaped like LinkRow, shown inside the links panel while links load. */
export function LinkRowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading links" className="divide-y divide-zinc-100">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={`${LINK_COLUMNS} px-4 py-3`}>
          <Skeleton className="h-4 w-3" />
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-9 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-3.5 w-32" style={{ width: `${30 + ((index * 17) % 25)}%` }} />
              <Skeleton className="h-3 w-48" style={{ width: `${45 + ((index * 13) % 30)}%` }} />
            </div>
          </div>
          <Skeleton className="ml-auto hidden h-3.5 w-8 md:block" />
          <div className="hidden items-center gap-2 md:flex">
            <Skeleton className="h-5 w-9 rounded-full" />
            <Skeleton className="h-3 w-14" />
          </div>
          <div className="flex justify-end gap-1.5">
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
          </div>
        </div>
      ))}
    </div>
  );
}
