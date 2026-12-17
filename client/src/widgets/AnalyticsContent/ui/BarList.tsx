import type { ReactNode } from "react";

export type BarListItem = {
  key: string;
  label: ReactNode;
  value: number;
  /** Small text after the label, e.g. a host name. */
  detail?: ReactNode;
};

type BarListProps = {
  items: BarListItem[];
  /** Name of the counted thing, e.g. "views", for screen readers. */
  unit: string;
  empty: string;
};

/** Ranked rows with an inline bar sized against the largest value and the share of the total. */
export function BarList({ items, unit, empty }: BarListProps) {
  const max = Math.max(1, ...items.map((item) => item.value));
  const total = items.reduce((sum, item) => sum + item.value, 0);

  if (items.length === 0 || total === 0) {
    return <p className="py-8 text-center text-sm text-zinc-400">{empty}</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => {
        const share = total ? Math.round((item.value / total) * 100) : 0;
        return (
          <li key={item.key} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate font-medium text-zinc-800">
                {item.label}
                {item.detail && <span className="ml-2 font-normal text-zinc-400">{item.detail}</span>}
              </span>
              <span className="shrink-0 tabular-nums text-zinc-900">
                <span className="font-semibold">{item.value.toLocaleString()}</span>
                <span className="sr-only"> {unit}</span>
                <span className="ml-2 inline-block w-9 text-right text-xs text-zinc-400">{share}%</span>
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-[#ea580c]"
                style={{ width: `${Math.max(2, (item.value / max) * 100)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
