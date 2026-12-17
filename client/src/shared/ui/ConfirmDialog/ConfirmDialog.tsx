import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, type LucideIcon } from "lucide-react";

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  /** "danger" for actions that throw work away. */
  tone?: "danger" | "default";
  icon?: LucideIcon;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * An in-app replacement for window.confirm: a centered card over a dimmed page.
 * Esc or clicking outside cancels. Focus starts on the safe choice and stays inside while open.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "default",
  icon: Icon = AlertTriangle,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  // Latest onCancel without re-running the open effect (which moves focus) on every render.
  const onCancelRef = useRef(onCancel);
  useEffect(() => {
    onCancelRef.current = onCancel;
  });

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCancelRef.current();
        return;
      }
      // Keep Tab inside the dialog.
      if (event.key === "Tab" && panelRef.current) {
        const buttons = panelRef.current.querySelectorAll<HTMLElement>("button");
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKey, true);
    return () => {
      document.removeEventListener("keydown", handleKey, true);
      previous?.focus();
    };
  }, [open]);

  if (!open) return null;

  const isDanger = tone === "danger";

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div aria-hidden className="modal-backdrop-in absolute inset-0 bg-zinc-950/40 backdrop-blur-[2px]" onClick={onCancel} />

      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className="modal-panel-in relative w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-[0_30px_80px_rgba(15,23,42,0.25)]"
      >
        <div className="flex gap-4">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
              isDanger ? "bg-red-50 text-red-500" : "bg-orange-50 text-orange-500"
            }`}
          >
            <Icon size={20} />
          </span>
          <div className="min-w-0 pt-0.5">
            <h2 id={titleId} className="text-lg font-bold text-zinc-900">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm leading-6 text-zinc-500">
                {description}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center rounded-xl border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-200"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold text-white transition focus-visible:outline-none focus-visible:ring-4 ${
              isDanger
                ? "bg-red-500 hover:bg-red-600 focus-visible:ring-red-200"
                : "bg-orange-500 hover:bg-orange-600 focus-visible:ring-orange-200"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
