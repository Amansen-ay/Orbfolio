export const LINK_FILTERS = ["All", "Published", "Hidden"] as const;
export type LinkFilter = (typeof LINK_FILTERS)[number];

export const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

export type ServerLink = {
  id: string;
  title: string;
  url: string;
  isActive: boolean;
  layout?: "classic" | "featured";
  thumbnail?: string;
  size?: "1x1" | "2x1" | "2x2";
  highlight?: boolean;
};

export function matchesFilter(link: ServerLink, filter: LinkFilter) {
  return filter === "All" || (filter === "Published" && link.isActive) || (filter === "Hidden" && !link.isActive);
}

/** "github.com/amansen" from "https://www.github.com/amansen/". */
export function displayUrl(url: string) {
  if (url.startsWith("mailto:")) return url.slice(7);
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

/** Shared column widths for the header row and every link row. */
export const LINK_COLUMNS = "grid grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-3 md:grid-cols-[20px_minmax(0,1fr)_96px_112px_88px] md:gap-4";
