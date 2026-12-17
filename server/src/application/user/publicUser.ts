import type { UserAppearance } from "../../domain/user/appearance.js";
import type { BlockData, BlockLayout, BlockType, TileSize } from "../../domain/blocks/block.js";
import type { LinkLayout } from "../../domain/links/link.js";

export interface PublicBlock {
    id: string;
    type: BlockType;
    title?: string;
    data: BlockData;
    /** Resolved for visitors: "afterLink" always names a visible link. */
    placement: "top" | "afterLink" | "bottom";
    afterLinkId?: string;
    size?: TileSize;
    layout?: BlockLayout;
}

export interface PublicLink {
    id: string;
    title: string;
    url: string;
    layout: LinkLayout;
    thumbnail?: string;
    size?: TileSize;
    highlight?: boolean;
}

/**
 * What anyone (no login) can see on a user's public page.
 * Private fields like email and date of birth are deliberately left out.
 */
export interface PublicUser {
    firstName: string;
    lastName: string;
    username?: string;
    displayName?: string;
    bio?: string;
    avatar?: string;
    country?: string;
    state?: string;
    appearance?: UserAppearance;
    links: PublicLink[];
    /** Switched-on content blocks, in page order. */
    blocks: PublicBlock[];
}
