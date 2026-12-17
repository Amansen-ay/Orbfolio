import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { PublicLink } from "@/shared/api/publicProfile";
import { resizedImage } from "@/shared/config/blockEmbeds";
import { displayHost, safeHref } from "@/shared/config/linkHref";

type FeaturedLinkProps = {
  link: PublicLink;
  icon?: ReactNode;
  /** Grid tiles: fill the tile. */
  fill?: boolean;
  /** Kept for callers; captions are always left-aligned. */
  align?: "center" | "left";
};

/**
 * A link shown big, clearly larger than any button:
 * - with a picture: a full-width card on the template's surface, the picture at 16:9 on top, then the title
 *   (16px bold) and the domain, with 12px padding;
 * - without one: the same surface as every other block (no accent fill), at least 120px tall, with a 40px site
 *   icon, the title at 18px bold and the domain.
 */
export function FeaturedLink({ link, icon, fill = false }: FeaturedLinkProps) {
  const href = safeHref(link.url);
  if (!href) return null;
  const host = displayHost(link.url);
  const highlight = link.highlight ? "pp-highlight" : "";

  if (!link.thumbnail) {
    // No picture: the template's own surface, like every other block (never an accent-filled card).
    // It stands out by size: at least 120px tall, a 40px site icon and an 18px bold title.
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`pp-press group pb-surface flex min-h-[120px] flex-col justify-between gap-4 p-4 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/30 ${
          fill ? "h-full" : ""
        } ${highlight}`}
      >
        <span className="flex items-start justify-between gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-black/5 bg-white text-zinc-900 [&_img]:!h-6 [&_img]:!w-6 [&_svg]:h-6 [&_svg]:w-6">
            {icon ?? <span className="text-base font-bold uppercase">{host.charAt(0)}</span>}
          </span>
          <ArrowUpRight size={20} className="shrink-0 text-(--pb-muted) transition-colors group-hover:text-(--pb-heading)" aria-hidden />
        </span>
        <span className="block min-w-0">
          <span className="block truncate text-lg font-bold leading-6 text-(--pb-heading)">{link.title}</span>
          <span className="block truncate text-[13px] leading-5 text-(--pb-muted)">{host}</span>
        </span>
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`pp-press group pb-surface block p-3 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/30 ${
        fill ? "flex h-full flex-col" : ""
      } ${highlight}`}
    >
      <span className={`relative block overflow-hidden rounded-[max(0px,calc(var(--pb-radius)-12px))] bg-(--pb-border) ${fill ? "min-h-0 flex-1" : "aspect-video"}`}>
        <img
          src={resizedImage(link.thumbnail, 960)}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
        />
      </span>
      {/* Always left-aligned: the title and domain read as one unit with the arrow on the right. */}
      <span className="flex items-center gap-3 px-1 pt-3 text-left">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-bold leading-6 text-(--pb-heading)">{link.title}</span>
          <span className="block truncate text-[13px] leading-5 text-(--pb-muted)">{host}</span>
        </span>
        <ArrowUpRight size={18} className="shrink-0 text-(--pb-muted)" aria-hidden />
      </span>
    </a>
  );
}
