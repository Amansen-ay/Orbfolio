import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Globe, Lock, MoreHorizontal, type LucideIcon } from "lucide-react";
import { useFloatingPanel } from "@/shared/ui/lib/useFloatingPanel";
import { useUpdateVisibility } from "@/shared/hooks/useUpdateVisibility";

type VisibilityMenuProps = {
  isPublic: boolean;
};

const OPTIONS: { value: boolean; label: string; description: string; icon: LucideIcon }[] = [
  { value: true, label: "Keep it public", description: "Anyone with your link can see your page.", icon: Globe },
  { value: false, label: "Make it private", description: "Visitors see a private notice instead.", icon: Lock },
];

/** The ⋯ button on the profile card: switch the public page between public and private. */
export function VisibilityMenu({ isPublic }: VisibilityMenuProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { mutate, isPending, isError } = useUpdateVisibility();

  const close = useCallback(() => setIsOpen(false), []);
  const { style } = useFloatingPanel({
    isOpen,
    triggerRef,
    panelRef,
    onOutsideClick: close,
    panelHeight: 140,
    minWidth: 236,
  });

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  function choose(value: boolean) {
    setIsOpen(false);
    if (value !== isPublic) mutate(value);
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Page visibility"
        title={isError ? "Couldn't update visibility. Try again." : "Page visibility"}
        onClick={() => setIsOpen((open) => !open)}
        disabled={isPending}
        className={`
          flex h-9 w-9 items-center justify-center rounded-lg border shadow-sm transition-colors
          ${isOpen ? "border-orange-300 bg-orange-50 text-orange-500" : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"}
          disabled:opacity-60
        `}
      >
        <MoreHorizontal size={18} />
      </button>

      {isOpen &&
        style &&
        createPortal(
          <div
            ref={panelRef}
            role="menu"
            aria-label="Page visibility"
            className="fixed z-[1000] overflow-hidden rounded-xl border border-zinc-200 bg-white p-1 shadow-[0_20px_50px_rgba(15,23,42,0.15)]"
            style={style}
          >
            <p className="px-2 pb-0.5 pt-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Page visibility
            </p>

            {OPTIONS.map(({ value, label, description, icon: Icon }) => {
              const isSelected = value === isPublic;
              return (
                <button
                  key={label}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => choose(value)}
                  className={`flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left transition-colors ${
                    isSelected ? "bg-orange-50" : "hover:bg-zinc-50"
                  }`}
                >
                  <Icon size={14} className={`mt-0.5 shrink-0 ${isSelected ? "text-orange-500" : "text-zinc-400"}`} />
                  <span className="min-w-0 flex-1">
                    <span className={`block text-xs font-semibold ${isSelected ? "text-orange-600" : "text-zinc-800"}`}>
                      {label}
                    </span>
                    <span className="block text-[11px] leading-4 text-zinc-500">{description}</span>
                  </span>
                  {isSelected && <Check size={14} className="mt-0.5 shrink-0 text-orange-500" />}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}
