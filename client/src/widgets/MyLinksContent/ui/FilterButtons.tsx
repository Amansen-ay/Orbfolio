export const LINK_FILTERS = ["All", "Published", "Hidden"] as const;
export type LinkFilter = (typeof LINK_FILTERS)[number];

type FilterButtonsProps = {
  active: LinkFilter;
  onChange: (filter: LinkFilter) => void;
};

export function FilterButtons({ active, onChange }: FilterButtonsProps) {
  return (
    <div className="flex w-fit rounded-2xl border border-zinc-200 bg-white p-1 shadow-sm">
      {LINK_FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          onClick={() => onChange(filter)}
          className={`
        rounded-xl
        px-7
        py-2.5
        text-sm
        font-semibold
        transition-all
        duration-200

        ${active === filter
              ? "bg-orange-50 text-orange-500"
              : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900"
            }
      `}
        >
          {filter}
        </button>
      ))}
    </div>
  )
}
