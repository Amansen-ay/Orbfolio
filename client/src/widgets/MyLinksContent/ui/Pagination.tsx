import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from "lucide-react";

export const PAGE_SIZE_OPTIONS = [5, 10, 25] as const;

type PaginationFooterProps = {
  page: number;
  totalPages: number;
  pageSize: number;
  total: number;
  shownFrom: number;
  shownTo: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

export function PaginationFooter({
  page,
  totalPages,
  pageSize,
  total,
  shownFrom,
  shownTo,
  onPageChange,
  onPageSizeChange,
}: PaginationFooterProps) {
  const [isPageSizeOpen, setIsPageSizeOpen] = useState(false);
  const pageSizeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isPageSizeOpen) return;

    function handleClickOutside(e: MouseEvent) {
      if (pageSizeRef.current && !pageSizeRef.current.contains(e.target as Node)) {
        setIsPageSizeOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isPageSizeOpen]);

  return (
    <div className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white px-6 py-4 shadow-sm">

      {/* Left */}

      <p className="text-sm font-medium text-zinc-500">
        Showing <span className="font-semibold text-zinc-900">{shownFrom}</span> to{" "}
        <span className="font-semibold text-zinc-900">{shownTo}</span> of{" "}
        <span className="font-semibold text-zinc-900">{total}</span> links
      </p>

      {/* Pagination */}

      <div className="flex items-center gap-3">

        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-xl
            border
            border-zinc-200
            text-zinc-500
            transition
            hover:bg-zinc-100
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          <ChevronLeft size={18} />
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
          <button
            type="button"
            key={pageNumber}
            onClick={() => onPageChange(pageNumber)}
            className={`
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-xl
              border
              text-sm
              font-semibold
              transition

              ${
                pageNumber === page
                  ? "border-orange-500 bg-orange-500 text-white"
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
              }
            `}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-xl
            border
            border-zinc-200
            text-zinc-500
            transition
            hover:bg-zinc-100
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          <ChevronRight size={18} />
        </button>

      </div>

      {/* Page Size */}

      <div ref={pageSizeRef} className="relative flex items-center gap-3">

        <span className="text-sm font-medium text-zinc-500">
          Show
        </span>

        <button
          type="button"
          onClick={() => setIsPageSizeOpen((open) => !open)}
          className="
            flex
            h-10
            w-20
            items-center
            justify-between
            rounded-xl
            border
            border-zinc-200
            bg-white
            px-4
            text-sm
            font-medium
            text-zinc-700
            transition
            hover:bg-zinc-50
          "
        >
          {pageSize}

          <ChevronDown size={16} />
        </button>

        {isPageSizeOpen && (
          <div
            className="
              absolute
              right-0
              top-12
              z-10
              w-20
              overflow-hidden
              rounded-xl
              border
              border-zinc-200
              bg-white
              shadow-lg
            "
          >
            {PAGE_SIZE_OPTIONS.map((option) => (
              <button
                type="button"
                key={option}
                onClick={() => {
                  onPageSizeChange(option);
                  setIsPageSizeOpen(false);
                }}
                className={`
                  block
                  w-full
                  px-4
                  py-2
                  text-left
                  text-sm
                  font-medium
                  transition
                  hover:bg-orange-50
                  ${option === pageSize ? "text-orange-500" : "text-zinc-700"}
                `}
              >
                {option}
              </button>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}
