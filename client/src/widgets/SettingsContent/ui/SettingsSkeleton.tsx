import { Skeleton, SkeletonPage } from "@/shared/ui/Skeleton";

function SectionSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <section className="grid gap-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm md:grid-cols-[260px_minmax(0,1fr)] md:gap-8">
      <div>
        <Skeleton className="h-9 w-9 rounded-xl" />
        <Skeleton className="mt-3 h-4 w-32" />
        <Skeleton className="mt-2 h-3 w-full" />
        <Skeleton className="mt-1.5 h-3 w-2/3" />
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** Settings page while the account loads: one block per settings section. */
export function SettingsSkeleton() {
  return (
    <SkeletonPage label="Loading settings" className="mx-auto flex max-w-5xl flex-col gap-5">
      <div className="space-y-2">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-4 w-72" />
      </div>

      <SectionSkeleton>
        <div className="divide-y divide-zinc-100">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="flex justify-between py-3.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3.5 w-40" />
            </div>
          ))}
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-[76px] rounded-xl" />
          <Skeleton className="h-[76px] rounded-xl" />
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <div className="max-w-md space-y-4">
          {[0, 1, 2].map((key) => (
            <div key={key} className="space-y-2">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          ))}
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
      </SectionSkeleton>

      <SectionSkeleton>
        <Skeleton className="h-[68px] w-full rounded-xl" />
      </SectionSkeleton>
    </SkeletonPage>
  );
}
