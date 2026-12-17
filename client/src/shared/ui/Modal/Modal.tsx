import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X, type LucideIcon } from "lucide-react";

type ModalProps = {
  title: string;
  description?: ReactNode;
  icon?: LucideIcon;
  /** Called after the close animation ends. */
  onClose: () => void;
  /** Set by the parent to play the close animation (e.g. after a successful save). */
  closing?: boolean;
  /** Blocks Esc and backdrop clicks, e.g. while an upload is running. */
  dismissible?: boolean;
  size?: "md" | "lg";
  children: ReactNode;
  footer?: ReactNode;
};

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * App dialog: rendered over the whole page, rises in and fades out, keeps focus inside,
 * closes on Esc or a click outside, and stops the page behind from scrolling.
 */
export function Modal({ title, description, icon: Icon, onClose, closing: closingProp = false, dismissible = true, size = "md", children, footer }: ModalProps) {
  const [closingSelf, setClosingSelf] = useState(false);
  const closing = closingProp || closingSelf;
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const dismissibleRef = useRef(dismissible);
  useEffect(() => {
    onCloseRef.current = onClose;
    dismissibleRef.current = dismissible;
  }, [onClose, dismissible]);

  function requestClose() {
    if (!dismissibleRef.current || closing) return;
    if (reducedMotion()) onCloseRef.current();
    else setClosingSelf(true);
  }

  // Closing from the parent with no animation to wait for.
  useEffect(() => {
    if (closingProp && reducedMotion()) onCloseRef.current();
  }, [closingProp]);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const first = panelRef.current?.querySelector<HTMLElement>("input, textarea, select, button:not([data-modal-close])");
    (first ?? panelRef.current)?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (!dismissibleRef.current) return;
        if (reducedMotion()) onCloseRef.current();
        else setClosingSelf(true);
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])"
      );
      if (focusable.length === 0) return;
      const firstEl = focusable[0];
      const lastEl = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === firstEl) {
        event.preventDefault();
        lastEl.focus();
      } else if (!event.shiftKey && document.activeElement === lastEl) {
        event.preventDefault();
        firstEl.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div aria-hidden className={`${closing ? "modal-backdrop-out" : "modal-backdrop-in"} absolute inset-0 bg-zinc-950/40 backdrop-blur-[2px]`} onClick={requestClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        onAnimationEnd={(event) => {
          if (closing && event.target === event.currentTarget) onClose();
        }}
        className={`${closing ? "modal-panel-out" : "modal-panel-in"} relative flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_24px_64px_rgba(15,23,42,0.22)] outline-none ${
          size === "lg" ? "max-w-xl" : "max-w-md"
        }`}
      >
        <div className="flex shrink-0 items-start gap-3 px-5 pb-4 pt-5">
          {Icon && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 shadow-sm">
              <Icon size={16} aria-hidden />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-base font-semibold text-zinc-900">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-0.5 text-sm text-zinc-500">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            data-modal-close
            onClick={requestClose}
            disabled={!dismissible}
            aria-label="Close"
            className="-mr-1 -mt-1 flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-40"
          >
            <X size={16} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto border-t border-zinc-100 px-5 py-5">{children}</div>
        {footer && <div className="flex shrink-0 items-center justify-end gap-2 border-t border-zinc-100 bg-zinc-50/70 px-5 py-3">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
