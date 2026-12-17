import { Skeleton, SkeletonPage } from "@/shared/ui/Skeleton";

function CardSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-2 h-3 w-56" />
      <div className="mt-5 flex flex-col gap-5">{children}</div>
    </section>
  );
}

function FieldSkeleton({ tall }: { tall?: boolean }) {
  return (
    <div className="space-y-2">
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className={`w-full rounded-xl ${tall ? "h-[88px]" : "h-11"}`} />
    </div>
  );
}

/** Profile page while the account loads: header, form cards and the summary column. */
export function ProfileSkeleton() {
  return (
    <SkeletonPage label="Loading profile" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-24 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-5">
          <CardSkeleton>
            <div className="flex items-center gap-5">
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-9 w-32 rounded-xl" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>
          </CardSkeleton>
          <CardSkeleton>
            <FieldSkeleton />
            <FieldSkeleton />
            <FieldSkeleton tall />
          </CardSkeleton>
          <CardSkeleton>
            <div className="grid gap-4 sm:grid-cols-2">
              <FieldSkeleton />
              <FieldSkeleton />
            </div>
          </CardSkeleton>
          <CardSkeleton>
            <FieldSkeleton />
          </CardSkeleton>
        </div>

        <aside className="flex flex-col gap-5">
          <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <Skeleton className="h-16 rounded-none" />
            <div className="-mt-10 flex flex-col items-center px-5 pb-5">
              <span className="rounded-full bg-white p-1">
                <Skeleton className="h-20 w-20 rounded-full" />
              </span>
              <Skeleton className="mt-3 h-5 w-36" />
              <Skeleton className="mt-2 h-3.5 w-24" />
              <Skeleton className="mt-4 h-3 w-52" />
              <Skeleton className="mt-1.5 h-3 w-40" />
              <Skeleton className="mt-5 h-9 w-32 rounded-xl" />
            </div>
          </section>
          <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <Skeleton className="h-4 w-20" />
            {[0, 1, 2, 3].map((key) => (
              <div key={key} className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-lg" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-2.5 w-16" />
                  <Skeleton className="h-3.5 w-40" />
                </div>
              </div>
            ))}
          </section>
        </aside>
      </div>
    </SkeletonPage>
  );
}
