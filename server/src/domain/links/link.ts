import type { TileSize } from '../blocks/block.js';

/** "featured" shows the link as a big card with its picture. */
export const LINK_LAYOUTS = ["classic", "featured"] as const;
export type LinkLayout = (typeof LINK_LAYOUTS)[number];

export interface Link {
    id: string;

    userId: string;

    title: string;

    url: string;

    order: number;

    isActive: boolean;

    /** Missing on links saved before layouts existed: "classic". */
    layout?: LinkLayout;

    /** Picture for featured links (stored copy of the page's preview image, or an upload). */
    thumbnail?: string;

    /** Grid templates only. */
    size?: TileSize;

    /** A gentle pulse to draw the eye. At most one link per page has it. */
    highlight?: boolean;

    createdAt: Date;

    updatedAt: Date;
}
