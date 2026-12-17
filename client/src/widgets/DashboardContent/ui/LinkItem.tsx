import type { ReactNode } from "react";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import type { DragHandleProps } from "@/shared/ui/SortableList";

type LinkItemProps = {
  link: {
    id: string;
    title: string;
    url: string;
    icon: ReactNode;
    enabled: boolean;
  };
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isToggling?: boolean;
  isDeleting?: boolean;
  dragHandleProps?: DragHandleProps;
  isDragging?: boolean;
};

function displayUrl(url: string) {
  if (url.startsWith("mailto:")) return url.slice(7);
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

/** One row of the dashboard's link list: drag handle, icon, title and URL, on/off switch, edit and delete. */
export function LinkItem({ link, onToggle, onEdit, onDelete, isToggling, isDeleting, dragHandleProps, isDragging }: LinkItemProps) {
  return (
    <div
      className={`group flex items-center gap-3 bg-white px-3 py-2.5 transition-colors hover:bg-zinc-50 ${
        isDragging ? "relative z-10 rounded-lg shadow-lg ring-1 ring-zinc-200" : ""
      } ${isDeleting ? "opacity-50" : ""}`}
    >
      <button
        type="button"
        aria-label={`Drag to reorder ${link.title}`}
        {...dragHandleProps}
        className={`touch-none rounded p-0.5 text-zinc-300 transition-colors hover:text-zinc-600 ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
      >
        <GripVertical size={16} />
      </button>

      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white ${
          link.enabled ? "text-zinc-700" : "text-zinc-400"
        }`}
      >
        {link.icon}
      </span>

      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-medium ${link.enabled ? "text-zinc-900" : "text-zinc-500"}`}>{link.title}</p>
        <p className="truncate text-xs text-zinc-500">{displayUrl(link.url)}</p>
      </div>

      {!link.enabled && <span className="hidden rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-500 sm:inline">Hidden</span>}

      <button
        type="button"
        role="switch"
        aria-checked={link.enabled}
        aria-label={`Show ${link.title} on your page`}
        onClick={onToggle}
        disabled={isToggling}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-60 ${link.enabled ? "bg-orange-500" : "bg-zinc-200"}`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-[left] ${link.enabled ? "left-[18px]" : "left-0.5"}`}
        />
      </button>

      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${link.title}`}
          className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
        >
          <Pencil size={15} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          aria-label={`Delete ${link.title}`}
          className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
