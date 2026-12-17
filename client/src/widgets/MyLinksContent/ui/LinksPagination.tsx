import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGE_SIZE_OPTIONS } from "../model/linkList";

type LinksPaginationProps = {
  page: number;
  totalPages: number;
  pageSize: number;
  total: number;
  shownFrom: number;
  shownTo: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

const pageButton =
  "flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 shadow-sm transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40";

/** Footer inside the links panel: range, rows per page, and previous/next. */
export function LinksPagination({ page, totalPages, pageSize, total, shownFrom, shownTo, onPageChange, onPageSizeChange }: LinksPaginationProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 px-4 py-3 text-sm text-zinc-500">
      <p>
        Showing <span className="font-medium tabular-nums text-zinc-900">{shownFrom}–{shownTo}</span> of{" "}
        <span className="font-medium tabular-nums text-zinc-900">{total}</span>
      </p>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2">
          <span>Rows per page</span>
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="h-8 rounded-md border border-zinc-200 bg-white px-2 text-sm text-zinc-800 shadow-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
          >
            {PAGE_SIZE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2">
          <span className="tabular-nums">
            Page {page} of {totalPages}
          </span>
          <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page" className={pageButton}>
            <ChevronLeft size={15} />
          </button>
          <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} aria-label="Next page" className={pageButton}>
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
