import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, GripVertical, Pencil, Sparkles, Star, Trash2 } from "lucide-react";
import type { Block, TileSize } from "@/shared/api/blocks";
import type { DragHandleProps } from "@/shared/ui/SortableList";
import { defaultTileSize } from "@/shared/config/templateBlocks";
import { resizedImage } from "@/shared/config/blockEmbeds";
import type { ServerLink } from "@/widgets/MyLinksContent/model/linkList";
import { displayUrl } from "@/widgets/MyLinksContent/model/linkList";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";
import { BlockThumb } from "@/widgets/ContentBlocksContent/ui/BlockRow";
import { blockName, blockSummary, blockTypeInfo } from "@/widgets/ContentBlocksContent/model/blockTypes";

const ICON_BUTTON =
  "flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 disabled:pointer-events-none disabled:opacity-30";

type RowShellProps = {
  name: string;
  dragHandleProps?: DragHandleProps;
  isDragging?: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (step: -1 | 1) => void;
  visual: ReactNode;
  title: ReactNode;
  subtitle: ReactNode;
  controls: ReactNode;
  dimmed?: boolean;
};

/** The common row: grip, picture, text, then the row's own controls and move buttons. */
function RowShell({ name, dragHandleProps, isDragging, canMoveUp, canMoveDown, onMove, visual, title, subtitle, controls, dimmed }: RowShellProps) {
  return (
    <div
      className={`group flex items-center gap-3 rounded-lg border bg-white py-2 pl-2 pr-2 transition-shadow ${
        isDragging ? "border-orange-300 shadow-lg ring-4 ring-orange-100" : "border-zinc-200 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:border-zinc-300"
      }`}
    >
      <button
        type="button"
        aria-label={`Drag ${name} to a new spot. Use the arrow keys after pressing space.`}
        {...dragHandleProps}
        className={`flex h-8 w-5 shrink-0 touch-none items-center justify-center rounded text-zinc-300 transition-colors hover:text-zinc-600 focus-visible:text-zinc-700 ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <GripVertical size={16} />
      </button>
      <div className={dimmed ? "opacity-50" : ""}>{visual}</div>
      <div className={`min-w-0 flex-1 ${dimmed ? "opacity-60" : ""}`}>
        <div className="flex min-w-0 items-center gap-2">{title}</div>
        <p className="truncate text-xs text-zinc-500">{subtitle}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {controls}
        <div className="hidden items-center sm:flex">
          <button type="button" onClick={() => onMove(-1)} disabled={!canMoveUp} aria-label={`Move ${name} up`} title="Move up" className={ICON_BUTTON}>
            <ArrowUp size={14} />
          </button>
          <button type="button" onClick={() => onMove(1)} disabled={!canMoveDown} aria-label={`Move ${name} down`} title="Move down" className={ICON_BUTTON}>
            <ArrowDown size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

/** On/off switch for showing an item on the page. */
function VisibilitySwitch({ on, onChange, label, disabled }: { on: boolean; onChange: () => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      title={on ? "Shown on your page" : "Hidden from your page"}
      onClick={onChange}
      disabled={disabled}
      className={`relative mx-1 h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-60 ${on ? "bg-orange-500" : "bg-zinc-200"}`}
    >
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-[left] ${on ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}

const SIZE_LABEL: Record<TileSize, string> = { "1x1": "1×1", "2x1": "2×1", "2x2": "2×2" };

/** Tile size for grid templates. "Auto" uses the default for the item's type. */
function SizePicker({ value, auto, onChange, name }: { value?: TileSize; auto: TileSize; onChange: (size: TileSize | null) => void; name: string }) {
  return (
    <select
      value={value ?? ""}
      onChange={(event) => onChange((event.target.value || null) as TileSize | null)}
      aria-label={`Tile size for ${name}`}
      title="Tile size on grid templates"
      className="h-8 rounded-md border border-zinc-200 bg-white px-1.5 text-xs font-medium text-zinc-700 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
    >
      <option value="">Auto ({SIZE_LABEL[auto]})</option>
      {(Object.keys(SIZE_LABEL) as TileSize[]).map((size) => (
        <option key={size} value={size}>
          {SIZE_LABEL[size]}
        </option>
      ))}
    </select>
  );
}

type CommonRowProps = {
  dragHandleProps?: DragHandleProps;
  isDragging?: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (step: -1 | 1) => void;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSize: (size: TileSize | null) => void;
  /** A grid template is active: show the tile size picker. */
  showSize: boolean;
  busy?: boolean;
};

export function LinkLayoutRow({ link, onStyle, ...props }: CommonRowProps & { link: ServerLink; onStyle: () => void }) {
  const featured = link.layout === "featured";
  return (
    <RowShell
      {...props}
      name={link.title}
      dimmed={!link.isActive}
      visual={
        featured && link.thumbnail ? (
          <img src={resizedImage(link.thumbnail, 160)} alt="" className="h-11 w-16 shrink-0 rounded-lg border border-zinc-200 object-cover" />
        ) : (
          <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-600 [&_svg]:h-4 [&_svg]:w-4">
            {getPreviewIcon(link.url)}
          </span>
        )
      }
      title={
        <>
          <p className="truncate text-sm font-medium text-zinc-900">{link.title}</p>
          <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-zinc-500">Link</span>
          {featured && <FeaturedBadge />}
        </>
      }
      subtitle={displayUrl(link.url)}
      controls={
        <>
          {props.showSize && <SizePicker value={link.size} auto={defaultTileSize(featured ? "featured" : "link") as TileSize} onChange={props.onSize} name={link.title} />}
          <VisibilitySwitch on={link.isActive} onChange={props.onToggle} label={`Show ${link.title} on your page`} disabled={props.busy} />
          <button type="button" onClick={onStyle} aria-label={`Style ${link.title}: classic or featured`} title="Classic or featured" className={ICON_BUTTON}>
            <Sparkles size={15} />
          </button>
          <button type="button" onClick={props.onEdit} aria-label={`Edit ${link.title}`} title="Edit" className={ICON_BUTTON}>
            <Pencil size={15} />
          </button>
          <button type="button" onClick={props.onDelete} aria-label={`Delete ${link.title}`} title="Delete" className={`${ICON_BUTTON} hover:bg-red-50 hover:text-red-600`}>
            <Trash2 size={15} />
          </button>
        </>
      }
    />
  );
}

function FeaturedBadge() {
  return (
    <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-orange-50 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-orange-600">
      <Star size={9} fill="currentColor" aria-hidden />
      Featured
    </span>
  );
}

/** Video, audio and image blocks switch between a compact row and a featured card. */
function hasBlockLayout(block: Block) {
  return block.type === "video" || block.type === "music" || block.type === "gallery";
}

export function BlockLayoutRow({ block, onLayout, ...props }: CommonRowProps & { block: Block; onLayout: () => void }) {
  const name = blockName(block);
  const isHeader = block.type === "header";
  const featured = block.layout === "featured";
  return (
    <RowShell
      {...props}
      name={name}
      dimmed={!block.isActive}
      visual={<BlockThumb block={block} />}
      title={
        <>
          <p className={`truncate text-sm font-medium text-zinc-900 ${isHeader ? "uppercase tracking-wide" : ""}`}>{name}</p>
          <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-zinc-500">{blockTypeInfo(block.type).label}</span>
          {featured && <FeaturedBadge />}
        </>
      }
      subtitle={blockSummary(block)}
      controls={
        <>
          {props.showSize && !isHeader && <SizePicker value={block.size} auto={defaultTileSize(block.type) as TileSize} onChange={props.onSize} name={name} />}
          <VisibilitySwitch on={block.isActive} onChange={props.onToggle} label={`Show ${name} on your page`} disabled={props.busy} />
          {hasBlockLayout(block) ? (
            <button
              type="button"
              onClick={onLayout}
              disabled={props.busy}
              aria-pressed={featured}
              aria-label={featured ? `Show ${name} as a compact row` : `Feature ${name} as a large card`}
              title={featured ? "Featured: switch to compact" : "Compact: switch to featured"}
              className={`${ICON_BUTTON} ${featured ? "text-orange-600" : ""}`}
            >
              <Sparkles size={15} />
            </button>
          ) : (
            <span aria-hidden className="w-8 shrink-0" />
          )}
          <button type="button" onClick={props.onEdit} aria-label={`Edit ${name}`} title="Edit" className={ICON_BUTTON}>
            <Pencil size={15} />
          </button>
          <button type="button" onClick={props.onDelete} aria-label={`Delete ${name}`} title="Delete" className={`${ICON_BUTTON} hover:bg-red-50 hover:text-red-600`}>
            <Trash2 size={15} />
          </button>
        </>
      }
    />
  );
}
