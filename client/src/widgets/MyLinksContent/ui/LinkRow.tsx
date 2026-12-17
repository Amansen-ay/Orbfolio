import { ExternalLink, GripVertical, Pencil, Trash2 } from "lucide-react";
import type { DragHandleProps } from "@/shared/ui/SortableList";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";
import { LINK_COLUMNS, displayUrl, type ServerLink } from "../model/linkList";

type LinkRowProps = {
  link: ServerLink;
  clicks?: number;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isToggling?: boolean;
  isDeleting?: boolean;
  dragHandleProps?: DragHandleProps;
  isDragging?: boolean;
  canDrag: boolean;
};

export function LinkRow({ link, clicks, onToggle, onEdit, onDelete, isToggling, isDeleting, dragHandleProps, isDragging, canDrag }: LinkRowProps) {
  return (
    <div
      className={`${LINK_COLUMNS} bg-white px-4 py-3 transition-colors hover:bg-zinc-50 ${
        isDragging ? "relative z-10 rounded-lg shadow-lg ring-1 ring-zinc-200" : ""
      } ${isDeleting ? "opacity-50" : ""}`}
    >
      {canDrag ? (
        <button
          type="button"
          aria-label={`Drag to reorder ${link.title}`}
          {...dragHandleProps}
          className={`touch-none rounded text-zinc-300 transition-colors hover:text-zinc-600 ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        >
          <GripVertical size={16} />
        </button>
      ) : (
        <span aria-hidden />
      )}

      {/* Link */}
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white ${
            link.isActive ? "text-zinc-700" : "text-zinc-400"
          }`}
        >
          {getPreviewIcon(link.url)}
        </span>
        <div className="min-w-0">
          <p className={`truncate text-sm font-medium ${link.isActive ? "text-zinc-900" : "text-zinc-500"}`}>{link.title}</p>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group/url inline-flex max-w-full items-center gap-1 text-xs text-zinc-500 hover:text-zinc-800"
          >
            <span className="truncate">{displayUrl(link.url)}</span>
            <ExternalLink size={11} className="shrink-0 opacity-0 transition-opacity group-hover/url:opacity-100" aria-hidden />
          </a>
        </div>
      </div>

      {/* Clicks */}
      <p className="hidden text-right text-sm tabular-nums text-zinc-700 md:block">
        {clicks === undefined ? <span className="text-zinc-300">—</span> : clicks.toLocaleString()}
      </p>

      {/* Status */}
      <div className="hidden items-center gap-2 md:flex">
        <button
          type="button"
          role="switch"
          aria-checked={link.isActive}
          aria-label={`Show ${link.title} on your page`}
          onClick={onToggle}
          disabled={isToggling}
          className={`relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-60 ${link.isActive ? "bg-orange-500" : "bg-zinc-200"}`}
        >
          <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-[left] ${link.isActive ? "left-[18px]" : "left-0.5"}`} />
        </button>
        <span className={`text-xs font-medium ${link.isActive ? "text-green-700" : "text-zinc-500"}`}>
          {link.isActive ? "Published" : "Hidden"}
        </span>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-0.5">
        <button
          type="button"
          role="switch"
          aria-checked={link.isActive}
          aria-label={`Show ${link.title} on your page`}
          onClick={onToggle}
          disabled={isToggling}
          className={`relative mr-1 h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-60 md:hidden ${link.isActive ? "bg-orange-500" : "bg-zinc-200"}`}
        >
          <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-[left] ${link.isActive ? "left-[18px]" : "left-0.5"}`} />
        </button>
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
