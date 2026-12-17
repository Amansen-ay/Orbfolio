import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import type { GalleryImage } from "@/shared/api/blocks";
import { resizedImage } from "@/shared/config/blockEmbeds";

/** Full-screen photo viewer: arrows and keys move between photos, Escape closes. `link` adds an "Open link" button. */
export function Lightbox({
  images,
  index,
  onClose,
  onMove,
  link,
}: {
  images: GalleryImage[];
  index: number;
  onClose: () => void;
  onMove: (step: number) => void;
  link?: string;
}) {
  const image = images[index];
  if (!image) return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      className="modal-backdrop-in fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
        if (event.key === "ArrowLeft") onMove(-1);
        if (event.key === "ArrowRight") onMove(1);
      }}
      tabIndex={-1}
      ref={(element) => element?.focus()}
    >
      <img
        src={resizedImage(image.url, 1600)}
        alt={image.alt ?? ""}
        className="modal-panel-in max-h-[85vh] max-w-full rounded-lg object-contain"
        onClick={(event) => event.stopPropagation()}
      />
      <div className="absolute bottom-6 left-1/2 flex max-w-[90vw] -translate-x-1/2 flex-col items-center gap-3">
        {image.alt && <p className="text-center text-sm text-white/85">{image.alt}</p>}
        {link && (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
          >
            Open link <ExternalLink size={14} aria-hidden />
          </a>
        )}
      </div>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
        <X size={20} />
      </button>
      {images.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(event) => {
              event.stopPropagation();
              onMove(-1);
            }}
            className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={(event) => {
              event.stopPropagation();
              onMove(1);
            }}
            className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}
    </div>,
    document.body
  );
}
