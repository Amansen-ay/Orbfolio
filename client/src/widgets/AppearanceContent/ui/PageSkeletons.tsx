import { Skeleton, SkeletonPage } from "@/shared/ui/Skeleton";

/** Templates grid while the account loads: header, device switch, filter chips and preview cards. */
export function TemplateGallerySkeleton({ desktop }: { desktop: boolean }) {
  return (
    <SkeletonPage label="Loading templates" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-11 w-48 rounded-xl" />
      </div>

      <div className="flex flex-wrap gap-2">
        {[64, 80, 72, 92, 70].map((width) => (
          <Skeleton key={width} className="h-8 rounded-full" style={{ width }} />
        ))}
      </div>

      <div
        className={`grid gap-5 ${
          desktop ? "grid-cols-1 md:grid-cols-2 2xl:grid-cols-3" : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
        }`}
      >
        {Array.from({ length: desktop ? 6 : 10 }, (_, index) => (
          <div key={index} className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <div className={`flex items-center justify-center bg-[#f6f3ef] ${desktop ? "aspect-[16/10] p-4" : "h-[340px] px-4 pt-5 pb-4"}`}>
              {desktop ? (
                <Skeleton className="h-full w-full rounded-lg bg-zinc-200/80" />
              ) : (
                <Skeleton className="aspect-[9/19] h-full rounded-[28px] bg-zinc-200/80" />
              )}
            </div>
            <div className="space-y-2 p-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonPage>
  );
}

/** Template detail while loading: top bar, big preview, and the info panel. */
export function TemplateDetailSkeleton() {
  return (
    <SkeletonPage label="Loading template" className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-32 rounded-lg" />
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex h-[calc(100dvh-10rem)] min-h-[480px] flex-1 items-center justify-center">
          <Skeleton className="aspect-[9/19] h-[85%] rounded-[40px]" />
        </div>
        <div className="w-full space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 lg:w-[360px]">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <div className="space-y-2.5 pt-2">
            {[0, 1, 2, 3].map((key) => (
              <Skeleton key={key} className="h-3.5 w-3/4" />
            ))}
          </div>
          <Skeleton className="mt-4 h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      </div>
    </SkeletonPage>
  );
}

/** Appearance editor while loading: the toolbar, the 720px preview stage and the controls panel. */
export function CustomizeSkeleton() {
  return (
    <SkeletonPage label="Loading appearance" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-44 rounded-xl" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-36 rounded-lg" />
          <Skeleton className="h-9 w-20 rounded-lg" />
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>
      </div>

      <div className="flex flex-col gap-5 lg:h-[720px] lg:flex-row">
        <section className="flex h-[720px] min-w-0 flex-1 items-center justify-center rounded-3xl border border-zinc-200 bg-[#FFF9F3]">
          <Skeleton className="aspect-[9/19] h-[80%] rounded-[40px] bg-zinc-200/80" />
        </section>

        <aside className="flex h-[720px] w-full shrink-0 flex-col gap-6 rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm lg:w-[400px]">
          <Skeleton className="h-11 w-full rounded-xl" />
          {[0, 1, 2].map((group) => (
            <div key={group} className="space-y-3">
              <Skeleton className="h-4 w-28" />
              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((tile) => (
                  <Skeleton key={tile} className="h-16 rounded-xl" />
                ))}
              </div>
            </div>
          ))}
          <div className="space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-2 w-full rounded-full" />
          </div>
        </aside>
      </div>
    </SkeletonPage>
  );
}
