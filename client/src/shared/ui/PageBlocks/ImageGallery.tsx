import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { Lightbox } from "./Lightbox";
import type { GalleryImage, ImageRatio, PublicBlock } from "@/shared/api/blocks";
import { imageSrcSet, resizedImage } from "@/shared/config/blockEmbeds";
import { safeHref } from "@/shared/config/linkHref";

type GalleryBlock = Extract<PublicBlock, { type: "gallery" }>;

const RATIO_CLASS: Record<ImageRatio, string> = {
  "1:1": "aspect-square",
  "4:5": "aspect-[4/5]",
  "4:3": "aspect-[4/3]",
  "16:9": "aspect-video",
};

type ImageGalleryProps = {
  block: GalleryBlock;
  /** Grid tiles: photos fill the tile (cover crop) instead of keeping their ratio. */
  fill?: boolean;
};

/** 1 photo at a fixed ratio, 2–4 in a two-column grid, 5 or more in a swipeable row. Always cropped, never stretched. */
export function ImageGallery({ block, fill = false }: ImageGalleryProps) {
  const { images, caption, link } = block.data;
  const ratio = RATIO_CLASS[block.data.ratio ?? "1:1"];
  const [open, setOpen] = useState<number | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const href = link ? safeHref(link) : undefined;
  const isCarousel = images.length >= 5 && !fill;
  // "fit" shows the whole picture (screenshots) on the card color instead of cropping it.
  const contain = block.data.fit === "fit" && (!fill || images.length === 1);

  function photo(image: GalleryImage, index: number, className: string, sizes: string) {
    const alt = image.alt ?? caption ?? "";
    const img = (
      <img
        src={resizedImage(image.url, 960)}
        srcSet={imageSrcSet(image.url)}
        sizes={sizes}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`h-full w-full ${contain ? "object-contain" : "object-cover transition duration-300 group-hover:scale-[1.03]"}`}
      />
    );
    const common = `group relative block overflow-hidden ${contain ? "bg-[color-mix(in_srgb,var(--pb-heading)_4%,transparent)]" : "bg-(--pb-border)"} pb-media focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/30 ${className}`;
    if (href) {
      return (
        <a key={image.url} href={href} target="_blank" rel="noopener noreferrer" className={common} aria-label={alt || "Open link"}>
          {img}
        </a>
      );
    }
    return (
      <button key={image.url} type="button" onClick={() => setOpen(index)} className={common} aria-label={alt ? `Open photo: ${alt}` : `Open photo ${index + 1}`}>
        {img}
      </button>
    );
  }

  let body;
  if (fill) {
    const shown = images.slice(0, 4);
    body = (
      <div className={`grid h-full gap-1 ${shown.length === 1 ? "grid-cols-1" : "grid-cols-2"} ${shown.length > 2 ? "grid-rows-2" : ""}`}>
        {shown.map((image, index) => photo(image, index, `h-full ${shown.length === 3 && index === 0 ? "row-span-2" : ""}`, "(min-width: 1024px) 300px, 50vw"))}
      </div>
    );
  } else if (images.length === 1) {
    body = photo(images[0]!, 0, `w-full ${ratio}`, "(min-width: 768px) 560px, 100vw");
  } else if (!isCarousel) {
    body = (
      <div className="grid grid-cols-2 gap-1.5">
        {images.map((image, index) =>
          photo(image, index, `${ratio} ${images.length === 3 && index === 0 ? "col-span-2 !aspect-video" : ""}`, "(min-width: 768px) 280px, 50vw")
        )}
      </div>
    );
  } else {
    const scroll = (step: number) => rowRef.current?.scrollBy({ left: step * rowRef.current.clientWidth * 0.8, behavior: "smooth" });
    body = (
      <div className="relative">
        <div ref={rowRef} className="pb-carousel flex snap-x snap-mandatory gap-1.5 overflow-x-auto" tabIndex={0} aria-label={`${images.length} photos, scroll sideways`}>
          {images.map((image, index) => photo(image, index, `${ratio} w-[78%] shrink-0 snap-start`, "(min-width: 768px) 440px, 78vw"))}
        </div>
        <button type="button" onClick={() => scroll(-1)} aria-label="Previous photos" className="absolute left-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur hover:bg-black/70 sm:flex">
          <ChevronLeft size={18} />
        </button>
        <button type="button" onClick={() => scroll(1)} aria-label="Next photos" className="absolute right-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur hover:bg-black/70 sm:flex">
          <ChevronRight size={18} />
        </button>
      </div>
    );
  }

  return (
    <figure className={`pb-surface pb-inset text-left ${fill ? "h-full" : ""}`}>
      {body}
      {!fill && (block.title || caption || href) && (
        <figcaption className="flex items-center justify-between gap-3 px-1 pt-2.5">
          <span className="min-w-0 flex-1">
            {block.title && <span className="block truncate text-[15px] font-semibold text-(--pb-heading)">{block.title}</span>}
            {caption && <span className="block truncate text-sm leading-6 text-(--pb-text)">{caption}</span>}
          </span>
          {href && <ExternalLink size={15} className="shrink-0 text-(--pb-muted)" aria-hidden />}
        </figcaption>
      )}
      {open !== null && (
        <Lightbox images={images} index={open} onClose={() => setOpen(null)} onMove={(step) => setOpen((current) => ((current ?? 0) + step + images.length) % images.length)} />
      )}
    </figure>
  );
}
