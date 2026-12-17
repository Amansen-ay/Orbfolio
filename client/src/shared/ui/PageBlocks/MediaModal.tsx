import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

type MediaModalProps = {
  label: string;
  onClose: () => void;
  /** Width of the player: wide for video, narrow for a music embed. */
  size?: "video" | "audio";
  children: ReactNode;
};

/** A dark full-screen viewer for a player. Its content (an iframe) is only created while it is open. */
export function MediaModal({ label, onClose, size = "video", children }: MediaModalProps) {
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      ref={(element) => element?.focus()}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      onClick={onClose}
      className="modal-backdrop-in fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-4 outline-none"
    >
      <div className={`modal-panel-in w-full ${size === "video" ? "max-w-4xl" : "max-w-md"}`} onClick={(event) => event.stopPropagation()}>
        {children}
      </div>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
      >
        <X size={20} />
      </button>
    </div>,
    document.body
  );
}
