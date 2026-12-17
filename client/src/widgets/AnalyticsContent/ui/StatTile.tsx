import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";

type StatTileProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  /** This period and the one before, to show the change. Leave out to hide the change. */
  current?: number;
  previous?: number;
  hint?: string;
};

function Change({ current, previous }: { current: number; previous: number }) {
  if (previous === 0 && current === 0) {
    return <span className="text-xs font-medium text-zinc-400">No change</span>;
  }
  if (previous === 0) {
    return <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">New</span>;
  }
  const percent = Math.round(((current - previous) / previous) * 100);
  const Icon = percent > 0 ? ArrowUpRight : percent < 0 ? ArrowDownRight : Minus;
  const tone = percent > 0 ? "bg-green-50 text-green-700" : percent < 0 ? "bg-red-50 text-red-600" : "bg-zinc-100 text-zinc-500";
  return (
    <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${tone}`}>
      <Icon size={13} aria-hidden />
      {percent > 0 ? "+" : ""}
      {percent}%
    </span>
  );
}

export function StatTile({ icon: Icon, label, value, current, previous, hint }: StatTileProps) {
  return (
    <div className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 text-sm font-medium text-zinc-500">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-500">
          <Icon size={16} aria-hidden />
        </span>
        {label}
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight tabular-nums text-zinc-900">{value}</p>
      <div className="mt-2 flex items-center gap-2">
        {current !== undefined && previous !== undefined && <Change current={current} previous={previous} />}
        <span className="text-xs text-zinc-400">{hint ?? "vs previous period"}</span>
      </div>
    </div>
  );
}
