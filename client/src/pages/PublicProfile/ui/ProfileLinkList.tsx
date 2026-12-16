import { ExternalLink } from "lucide-react";
import type { PublicLink } from "@/shared/api/publicProfile";
import { getLinkVisual } from "@/widgets/MyLinksContent/ui/linkVisual";
import { displayHost, safeHref } from "../linkUtils";

/**
 * Public link cards, in the same style as the app's own link cards (My Links / dashboard):
 * rounded card, platform-colored icon tile, title + address. Surfaces and text come from the
 * --pp-* theme variables so future templates can restyle them.
 */
export function ProfileLinkList({ links, variant = "list" }: { links: PublicLink[]; variant?: "list" | "grid" }) {
  const safeLinks = links.filter((link) => safeHref(link.url));
  const isGrid = variant === "grid";

  return (
    <ul className={isGrid ? "grid grid-cols-2 gap-4" : "space-y-3"}>
      {safeLinks.map((link, index) => {
        const visual = getLinkVisual(link.url);

        return (
          <li key={link.id} className="fade-up" style={{ animationDelay: `${160 + index * 60}ms` }}>
            <a
              href={safeHref(link.url)}
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex rounded-[var(--pp-card-radius,1rem)] border border-(--pp-border) bg-(--pp-surface) px-3 py-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-(--pp-accent)/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/20 ${
                isGrid ? "h-full flex-col gap-5 p-5" : "items-center gap-4"
              }`}
            >
              <span className={isGrid ? "flex items-start justify-between" : "contents"}>
                <span className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl text-xl text-zinc-800 ${visual.background}`}>
                  {visual.icon}
                </span>
                {isGrid && (
                  <span className="text-(--pp-text) transition-colors duration-200 group-hover:text-(--pp-accent)">
                    <ExternalLink size={18} />
                  </span>
                )}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-lg font-semibold text-(--pp-heading)">{link.title}</span>
                <span className="mt-0.5 block truncate text-sm text-(--pp-text)">{displayHost(link.url)}</span>
              </span>

              {!isGrid && (
                <span className="mr-2 shrink-0 text-(--pp-text) transition-colors duration-200 group-hover:text-(--pp-accent)">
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
