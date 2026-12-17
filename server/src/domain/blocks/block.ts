/**
 * Content blocks: everything on the public page besides links and the profile header.
 * Links live in their own collection; together with blocks they form one ordered page
 * (a block's placement says which link it follows).
 */
export const BLOCK_TYPES = ["video", "music", "gallery", "text", "header"] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

/** Tile size on grid (bento) templates. Other templates ignore it. */
export const TILE_SIZES = ["1x1", "2x1", "2x2"] as const;
export type TileSize = (typeof TILE_SIZES)[number];

export type VideoProvider = "youtube" | "vimeo";
export type MusicProvider = "spotify" | "soundcloud";

export const VIDEO_MODES = ["embed", "linkOut"] as const;
export type VideoMode = (typeof VIDEO_MODES)[number];

export interface VideoData {
    provider: VideoProvider;
    /** The provider's video id. The player URL is rebuilt from this, never taken from user input. */
    embedId: string;
    /** The link the owner pasted, normalized, for "open on YouTube". */
    url: string;
    /** Still shown before the player loads. Missing: YouTube's own still is used. */
    thumbnail?: string;
    /** Length in seconds, when the provider reports it. */
    duration?: number;
    /** "embed" plays on the page after a click; "linkOut" opens the video on its site. Missing means "embed". */
    mode?: VideoMode;
}

/** A Spotify or SoundCloud player. */
export interface EmbedMusicData {
    provider: MusicProvider;
    /** Spotify: "track/<id>", "album/<id>", ... SoundCloud: the track or set URL. */
    embedId: string;
    url: string;
    artist?: string;
    cover?: string;
}

/** An uploaded audio file played by the page's own player. */
export interface FileMusicData {
    provider: "file";
    /** Cloudinary URL of the audio file. */
    src: string;
    artist?: string;
    cover?: string;
}

export type MusicData = EmbedMusicData | FileMusicData;

export interface GalleryImage {
    url: string;
    alt?: string;
}

export const IMAGE_RATIOS = ["1:1", "4:5", "4:3", "16:9"] as const;
export type ImageRatio = (typeof IMAGE_RATIOS)[number];

/** "fill" crops to the shape; "fit" shows the whole picture (screenshots) on the card color. */
export const IMAGE_FITS = ["fill", "fit"] as const;
export type ImageFit = (typeof IMAGE_FITS)[number];

export interface GalleryData {
    images: GalleryImage[];
    /** Every photo is cropped to this shape. Missing means "1:1". */
    ratio?: ImageRatio;
    /** Missing means "fill". */
    fit?: ImageFit;
    caption?: string;
    /** Where a click on the photos goes, instead of opening the viewer. */
    link?: string;
}

export interface TextData {
    heading?: string;
    body: string;
}

/** How a section shows its items: one under another, or as cards in a row that scrolls sideways. */
export const SECTION_ARRANGEMENTS = ["stack", "carousel"] as const;
export type SectionArrangement = (typeof SECTION_ARRANGEMENTS)[number];

/**
 * A section: a label over the items that follow it, up to the next section. Stored as the "header" type so
 * existing pages keep working. `arrange` is missing for stacked (the default).
 */
export interface HeaderData {
    text: string;
    arrange?: "carousel";
}

export type BlockData = VideoData | MusicData | GalleryData | TextData | HeaderData;

/**
 * Video, audio and image blocks: a compact row the size of a link button, or a large featured card.
 * Missing means "compact". Other types ignore it.
 */
export const BLOCK_LAYOUTS = ["compact", "featured"] as const;
export type BlockLayout = (typeof BLOCK_LAYOUTS)[number];
export const LAYOUT_TYPES: readonly BlockType[] = ["video", "music", "gallery"];

/** Where the block shows among the links: above them all, right after one link, or below them all. */
export const BLOCK_PLACEMENTS = ["top", "afterLink", "bottom"] as const;
export type BlockPlacement = (typeof BLOCK_PLACEMENTS)[number];

export interface Block {
    id: string;
    userId: string;
    type: BlockType;
    /** Optional heading shown above the block (the track name for audio). */
    title?: string;
    data: BlockData;
    /** Missing on blocks saved before placements existed: treated as "bottom". */
    placement?: BlockPlacement;
    /** The link this block follows when placement is "afterLink". */
    afterLinkId?: string;
    /** Grid templates only. Missing: the default size for the type. */
    size?: TileSize;
    /** Media blocks only; see BLOCK_LAYOUTS. */
    layout?: BlockLayout;
    order: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export const MAX_BLOCKS = 30;
export const MAX_BLOCK_TITLE = 60;
export const MAX_TEXT_HEADING = 60;
export const MAX_TEXT_BODY = 280;
export const MAX_HEADER_TEXT = 40;
export const MAX_GALLERY_IMAGES = 10;
export const MAX_IMAGE_ALT = 120;
export const MAX_CAPTION = 120;
export const MAX_ARTIST = 60;
