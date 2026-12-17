import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { getMyAnalytics } from "@/shared/api/analytics";

type StatProps = {
  label: string;
  value?: string;
  current?: number;
  previous?: number;
  note?: string;
};

function Delta({ current, previous }: { current: number; previous: number }) {
  if (previous === 0) {
    return current > 0 ? <span className="text-xs font-medium text-green-700">New</span> : null;
  }
  const percent = Math.round(((current - previous) / previous) * 100);
  if (percent === 0) return <span className="text-xs font-medium text-zinc-500">0%</span>;
  const up = percent > 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center text-xs font-medium tabular-nums ${up ? "text-green-700" : "text-red-600"}`}>
      <Icon size={13} aria-hidden />
      {Math.abs(percent)}%
    </span>
  );
}

function Stat({ label, value, current, previous, note }: StatProps) {
  return (
    <div className="min-w-0 px-5 py-4">
      <p className="text-xs font-medium text-zinc-500">{label}</p>
      <div className="mt-1.5 flex items-baseline gap-2">
        {value === undefined ? (
          <span className="h-7 w-16 animate-pulse rounded bg-zinc-100" />
        ) : (
          <span className="text-2xl font-semibold tracking-tight tabular-nums text-zinc-900">{value}</span>
        )}
        {current !== undefined && previous !== undefined && <Delta current={current} previous={previous} />}
      </div>
      {note && <p className="mt-1 truncate text-xs text-zinc-400">{note}</p>}
    </div>
  );
}

/** Last-7-days numbers in one strip, linking to the full Analytics page. */
export function StatsRow({ activeLinks, totalLinks }: { activeLinks?: number; totalLinks?: number }) {
  const { data, isError } = useQuery({
    queryKey: ["analytics", 7],
    queryFn: () => getMyAnalytics(7),
  });

  const unavailable = isError ? "—" : undefined;
  const totals = data?.totals;
  const rate = totals ? (totals.views > 0 ? `${((totals.clicks / totals.views) * 100).toFixed(1)}%` : "—") : unavailable;

  return (
    <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <header className="flex items-center justify-between border-b border-zinc-100 px-5 py-3">
        <h2 className="text-sm font-semibold text-zinc-900">Last 7 days</h2>
        <Link to="/analytics" className="text-xs font-medium text-orange-600 hover:text-orange-700">
          View analytics
        </Link>
      </header>
      <div className="grid grid-cols-2 gap-px bg-zinc-100 md:grid-cols-4 [&>*]:bg-white">
        <Stat
          label="Page views"
          value={totals ? totals.views.toLocaleString() : unavailable}
          current={totals?.views}
          previous={data?.previous.views}
          note="vs previous 7 days"
        />
        <Stat
          label="Unique visitors"
          value={totals ? totals.visitors.toLocaleString() : unavailable}
          current={totals?.visitors}
          previous={data?.previous.visitors}
          note="vs previous 7 days"
        />
        <Stat
          label="Link clicks"
          value={totals ? totals.clicks.toLocaleString() : unavailable}
          current={totals?.clicks}
          previous={data?.previous.clicks}
          note={rate ? `${rate} click rate` : undefined}
        />
        <Stat
          label="Live links"
          value={activeLinks === undefined ? undefined : activeLinks.toLocaleString()}
          note={totalLinks === undefined ? undefined : `${totalLinks} in total`}
        />
      </div>
    </section>
  );
}
