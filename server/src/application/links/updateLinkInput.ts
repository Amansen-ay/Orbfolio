export interface UpdateLinkInput {
    userId: string;
    id: string;
    title?: string;
    url?: string;
    isActive?: boolean;
    layout?: unknown;
    /** A picture URL, or "" / null to remove it. */
    thumbnail?: unknown;
    /** "1x1" | "2x1" | "2x2", or "" / null for the default. */
    size?: unknown;
    /** true to highlight this link (and stop highlighting any other), false to stop. */
    highlight?: unknown;
}
