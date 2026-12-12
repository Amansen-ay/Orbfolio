import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from "react";

export type FloatingPosition = {
  left: number;
  width: number;
  /** Distance from the top of the viewport (placement "bottom") or from the bottom (placement "top"). */
  offset: number;
  placement: "bottom" | "top";
};

type Options = {
  isOpen: boolean;
  triggerRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLElement | null>;
  onOutsideClick: () => void;
  /** Expected panel height, used to decide whether to open upward. */
  panelHeight: number;
  /** Minimum panel width (defaults to the trigger width). */
  minWidth?: number;
  gap?: number;
};

/**
 * Positions a panel (rendered in a portal with `position: fixed`) next to its trigger,
 * flips it above when there isn't room below, follows scroll/resize, and reports
 * clicks outside both elements.
 */
export function useFloatingPanel({
  isOpen,
  triggerRef,
  panelRef,
  onOutsideClick,
  panelHeight,
  minWidth = 0,
  gap = 8,
}: Options) {
  const [position, setPosition] = useState<FloatingPosition | null>(null);

  const update = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const margin = 8;
    const viewportHeight = window.innerHeight;
    const rect = trigger.getBoundingClientRect();
    // Prefer the real rendered height once the panel exists; fall back to the estimate.
    const height = panelRef.current?.offsetHeight || panelHeight;

    const spaceBelow = viewportHeight - rect.bottom - gap - margin;
    const spaceAbove = rect.top - gap - margin;
    const placement = spaceBelow >= height || spaceBelow >= spaceAbove ? "bottom" : "top";

    let offset = placement === "bottom" ? rect.bottom + gap : viewportHeight - rect.top + gap;
    // If it doesn't fit on either side, slide it (over the trigger if needed) so it stays fully on screen.
    const maxOffset = viewportHeight - height - margin;
    offset = Math.max(margin, Math.min(offset, maxOffset));

    const width = Math.max(rect.width, minWidth);
    const left = Math.max(margin, Math.min(rect.left, window.innerWidth - width - margin));

    setPosition({ left, width, placement, offset });
  }, [triggerRef, panelRef, panelHeight, minWidth, gap]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    update();
    // Re-measure once the panel has rendered, using its real height.
    const frame = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [isOpen, update]);

  useEffect(() => {
    if (!isOpen) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      onOutsideClick();
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen, triggerRef, panelRef, onOutsideClick]);

  const style =
    position &&
    ({
      left: position.left,
      width: position.width,
      ...(position.placement === "bottom" ? { top: position.offset } : { bottom: position.offset }),
    } as const);

  return { position, style };
}
