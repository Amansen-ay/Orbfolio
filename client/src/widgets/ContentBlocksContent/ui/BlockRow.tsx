import { CornerDownRight, Pencil, Trash2 } from "lucide-react";
import type { Block } from "@/shared/api/blocks";
import { videoThumbnail } from "@/shared/config/blockEmbeds";
import { blockName, blockSummary, blockTypeInfo } from "../model/blockTypes";

type BlockRowProps = {
  block: Block;
  /** Where it sits on the page, e.g. "After GitHub". */
  placement: string;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isToggling?: boolean;
  isDeleting?: boolean;
};

/** Small picture of what the block holds: video still, first photo, or the type icon. */
export function BlockThumb({ block }: { block: Block }) {
  const Icon = blockTypeInfo(block.type).icon;
  const src = block.type === "video" ? videoThumbnail(block.data) : block.type === "gallery" ? block.data.images[0]?.url : null;
  return (
    <span className="relative flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-500">
      {src ? <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Icon size={18} aria-hidden />}
      {src && (
        <span className="absolute bottom-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded bg-black/60 text-white">
          <Icon size={10} aria-hidden />
        </span>
      )}
    </span>
  );
}

export function BlockRow({ block, placement, onToggle, onEdit, onDelete, isToggling, isDeleting }: BlockRowProps) {
  const name = blockName(block);
  return (
    <div
      className={`flex items-center gap-3 bg-white px-4 py-3 transition-colors hover:bg-zinc-50 ${isDeleting ? "opacity-50" : ""}`}
    >
      <BlockThumb block={block} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className={`truncate text-sm font-medium ${block.isActive ? "text-zinc-900" : "text-zinc-500"}`}>{name}</p>
          <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-zinc-500">
            {blockTypeInfo(block.type).label}
          </span>
        </div>
        <p className="flex min-w-0 items-center gap-1.5 text-xs text-zinc-500">
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-zinc-700">
            <CornerDownRight size={12} className="text-zinc-400" aria-hidden />
            {placement}
          </span>
          <span aria-hidden className="text-zinc-300">·</span>
          <span className="truncate">{blockSummary(block)}</span>
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={block.isActive}
        aria-label={`Show ${name} on your page`}
        onClick={onToggle}
        disabled={isToggling}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-60 ${block.isActive ? "bg-orange-500" : "bg-zinc-200"}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-[left] ${block.isActive ? "left-[18px]" : "left-0.5"}`} />
      </button>

      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${name}`}
          className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
        >
          <Pencil size={15} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          aria-label={`Delete ${name}`}
          className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
