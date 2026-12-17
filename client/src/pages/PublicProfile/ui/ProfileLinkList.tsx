import { ExternalLink } from "lucide-react";
import type { PublicLink } from "@/shared/api/publicProfile";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";
import { displayHost, safeHref } from "../linkUtils";

/**
 * Public link cards, in the same style as the app's own link cards (My Links / dashboard):
 * rounded card, platform-colored icon tile, title + address. Surfaces and text come from the
 * --pp-* theme variables so future templates can restyle them.
 */
export function ProfileLinkList({ links, variant = "list", start = 0 }: { links: PublicLink[]; variant?: "list" | "grid"; start?: number }) {
  const safeLinks = links.filter((link) => safeHref(link.url));
  const isGrid = variant === "grid";

  return (
    <ul className={isGrid ? "grid grid-cols-2 gap-(--pb-gap)" : "flex flex-col gap-(--pb-gap)"}>
      {safeLinks.map((link, index) => {
        return (
          <li key={link.id} className="fade-up" style={{ animationDelay: `${160 + (start + index) * 60}ms` }}>
            <a
              href={safeHref(link.url)}
              target="_blank"
              rel="noopener noreferrer"
              className={`pb-surface pp-press group flex min-h-14 ${link.highlight ? "pp-highlight" : ""} focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/20 ${
                isGrid ? "h-full flex-col gap-5 p-5" : "items-center gap-3 px-4 py-2.5"
              }`}
            >
              <span className={isGrid ? "flex items-start justify-between" : "contents"}>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center text-(--pb-heading) [&_img]:!h-5 [&_img]:!w-5 [&_svg]:h-5 [&_svg]:w-5">
                  {getPreviewIcon(link.url)}
                </span>
                {isGrid && (
                  <span className="text-(--pb-muted) transition-colors duration-200 group-hover:text-(--pb-heading)">
                    <ExternalLink size={18} />
                  </span>
                )}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-semibold leading-6 text-(--pb-heading)">{link.title}</span>
                <span className="block truncate text-[13px] leading-5 text-(--pb-muted)">{displayHost(link.url)}</span>
              </span>

              {!isGrid && (
                <span className="mr-2 shrink-0 text-(--pb-muted) transition-colors duration-200 group-hover:text-(--pb-heading)">
                  <ExternalLink size={18} />
                </span>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
