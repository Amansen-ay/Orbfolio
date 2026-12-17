import { api } from "./axiosInstance";

export type BlockType = "video" | "music" | "gallery" | "text" | "header";

/** Tile size on grid (bento) templates. Other templates ignore it. */
export type TileSize = "1x1" | "2x1" | "2x2";
export type VideoMode = "embed" | "linkOut";
export type ImageRatio = "1:1" | "4:5" | "4:3" | "16:9";
/** "fill" crops to the shape; "fit" shows the whole picture (screenshots). */
export type ImageFit = "fill" | "fit";
/** Video, audio and image: a row the size of a link button (default) or a large card. */
export type BlockLayout = "compact" | "featured";

export type VideoData = {
  provider: "youtube" | "vimeo";
  embedId: string;
  url: string;
  thumbnail?: string;
  /** Seconds. */
  duration?: number;
  /** Missing means "embed". */
  mode?: VideoMode;
};
export type EmbedMusicData = { provider: "spotify" | "soundcloud"; embedId: string; url: string; artist?: string; cover?: string };
export type FileMusicData = { provider: "file"; src: string; artist?: string; cover?: string };
export type MusicData = EmbedMusicData | FileMusicData;
export type GalleryImage = { url: string; alt?: string };
export type GalleryData = { images: GalleryImage[]; ratio?: ImageRatio; fit?: ImageFit; caption?: string; link?: string };
export type TextData = { heading?: string; body: string };
/** How a section shows its items: stacked (the default, no value) or side-by-side cards that scroll sideways. */
export type SectionArrangement = "stack" | "carousel";
/** A section ("header" type): a name over the items that follow it, up to the next section. */
export type HeaderData = { text: string; arrange?: "carousel" };

/** Where a block sits on the page: above all links, right after one link, or under all links. */
export type BlockPlacement = "top" | "afterLink" | "bottom";

type BlockBase = { id: string; title?: string; placement?: BlockPlacement; afterLinkId?: string; size?: TileSize; layout?: BlockLayout };
/** A block as the public page sees it. */
export type PublicBlock =
  | (BlockBase & { type: "video"; data: VideoData })
  | (BlockBase & { type: "music"; data: MusicData })
  | (BlockBase & { type: "gallery"; data: GalleryData })
  | (BlockBase & { type: "text"; data: TextData })
  | (BlockBase & { type: "header"; data: HeaderData });

/** The owner's view adds order and visibility. */
export type Block = PublicBlock & { order: number; isActive: boolean; createdAt: string; updatedAt: string };

/** What the editor sends. Each type sends its whole content every time. */
export type BlockInput = {
  title?: string;
  /** Video, or Spotify/SoundCloud audio. */
  url?: string;
  thumbnail?: string | null;
  duration?: number;
  mode?: VideoMode;
  /** Audio: "file" with `src`, or a link in `url`. */
  source?: "file" | "link";
  src?: string;
  artist?: string;
  cover?: string | null;
  images?: GalleryImage[];
  ratio?: ImageRatio;
  fit?: ImageFit;
  caption?: string;
  link?: string;
  heading?: string;
  body?: string;
  text?: string;
  /** Sections only. */
  arrange?: SectionArrangement;
  size?: TileSize | null;
  layout?: BlockLayout | null;
  placement?: BlockPlacement;
  /** Required when placement is "afterLink". */
  afterLinkId?: string;
};

// Same limits the server checks.
export const MAX_BLOCKS = 30;
export const MAX_BLOCK_TITLE = 60;
export const MAX_TEXT_HEADING = 60;
export const MAX_TEXT_BODY = 280;
export const MAX_HEADER_TEXT = 40;
export const MAX_GALLERY_IMAGES = 10;
export const MAX_IMAGE_ALT = 120;
export const MAX_CAPTION = 120;
export const MAX_ARTIST = 60;

function auth() {
  return { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } };
}

export async function getBlocks(): Promise<Block[]> {
  return (await api.get<Block[]>("/blocks", auth())).data;
}

export async function addBlock(type: BlockType, input: BlockInput): Promise<Block> {
  return (await api.post<Block>("/blocks", { type, ...input }, auth())).data;
}

export async function updateBlock(id: string, input: BlockInput & { isActive?: boolean }): Promise<Block> {
  return (await api.patch<Block>(`/blocks/${encodeURIComponent(id)}`, input, auth())).data;
}

export async function deleteBlock(id: string): Promise<void> {
  await api.delete(`/blocks/${encodeURIComponent(id)}`, auth());
}

/** Uploads one gallery photo (JPG, PNG, WebP or GIF, up to 5 MB) and returns its URL. */
export async function uploadBlockImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("image", file);
  return (await api.post<{ url: string }>("/blocks/images", form, auth())).data.url;
}

/** One block's spot when saving the whole page layout. */
export type BlockArrangementInput = { id: string; placement: BlockPlacement; afterLinkId?: string };

/** Saves every block's position and order at once (the page layout editor). List each block exactly once, in page order. */
export async function arrangeBlocks(items: BlockArrangementInput[], linkIds?: string[]): Promise<void> {
  await api.put("/blocks/layout", { items, ...(linkIds && { linkIds }) }, auth());
}

/** What the server found at a pasted URL, to pre-fill the editor. */
export type UrlPreview = {
  kind: "video" | "music" | "image" | "link";
  url: string;
  provider?: "youtube" | "vimeo" | "spotify" | "soundcloud";
  title?: string;
  artist?: string;
  thumbnail?: string;
  duration?: number;
  siteName?: string;
};

export async function previewUrl(url: string): Promise<UrlPreview> {
  return (await api.post<UrlPreview>("/media/preview", { url }, auth())).data;
}

/** Uploads one audio file (up to 15 MB) and returns its URL. */
export async function uploadBlockAudio(file: File): Promise<string> {
  const form = new FormData();
  form.append("audio", file);
  return (await api.post<{ url: string }>("/media/audio", form, auth())).data.url;
}
