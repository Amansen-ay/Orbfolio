import { Search, X } from "lucide-react";
import { LINK_FILTERS, type LinkFilter } from "../model/linkList";

type LinksToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  filter: LinkFilter;
  onFilterChange: (filter: LinkFilter) => void;
  counts: Record<LinkFilter, number>;
};

/** Search on the left, status tabs with counts on the right. */
export function LinksToolbar({ search, onSearchChange, filter, onFilterChange, counts }: LinksToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 px-4 py-3">
      <div role="tablist" aria-label="Filter links" className="flex gap-1 rounded-lg bg-zinc-100 p-0.5">
        {LINK_FILTERS.map((item) => {
          const active = item === filter;
          return (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onFilterChange(item)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors ${
                active ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              {item}
              <span className={`rounded px-1.5 text-xs tabular-nums ${active ? "bg-zinc-100 text-zinc-700" : "text-zinc-400"}`}>
                {counts[item]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative w-full sm:w-72">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" aria-hidden />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by title or URL"
          aria-label="Search links"
          className="h-9 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-8 text-sm text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100 [&::-webkit-search-cancel-button]:hidden"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
