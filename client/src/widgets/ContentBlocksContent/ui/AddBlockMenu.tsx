import { useEffect, useRef, useState } from "react";
import { ChevronDown, Link2, Plus } from "lucide-react";
import type { BlockType } from "@/shared/api/blocks";
import { BLOCK_TYPE_INFO } from "../model/blockTypes";

const LINK_ITEM = { type: "link" as const, label: "Link", description: "A button to any page: shop, portfolio, booking", icon: Link2 };

type AddBlockMenuProps<WithLink extends boolean> = {
  onPick: (type: WithLink extends true ? BlockType | "link" : BlockType) => void;
  disabled?: boolean;
  /** Offer "Link" first (the page editor adds links and blocks from one menu). */
  includeLink?: WithLink;
  label?: string;
};

/** "Add block" button with a menu of block types. */
export function AddBlockMenu<WithLink extends boolean = false>({ onPick, disabled, includeLink, label = "Add block" }: AddBlockMenuProps<WithLink>) {
  const items = includeLink ? [LINK_ITEM, ...BLOCK_TYPE_INFO] : BLOCK_TYPE_INFO;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Plus size={15} aria-hidden />
        {label}
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>

      {open && (
        <div role="menu" className="modal-panel-in absolute right-0 top-11 z-30 w-72 rounded-xl border border-zinc-200 bg-white p-1 shadow-[0_16px_40px_rgba(15,23,42,0.14)]">
          {items.map(({ type, label: itemLabel, description, icon: Icon }) => (
            <button
              key={type}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                (onPick as (type: BlockType | "link") => void)(type);
              }}
              className="flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-zinc-50 focus-visible:bg-zinc-50 focus-visible:outline-none"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600">
                <Icon size={15} aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-zinc-900">{itemLabel}</span>
                <span className="block text-xs leading-5 text-zinc-500">{description}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
