import {
    BLOCK_TYPES,
    IMAGE_RATIOS,
    IMAGE_FITS,
    BLOCK_LAYOUTS,
    SECTION_ARRANGEMENTS,
    LAYOUT_TYPES,
    type BlockLayout,
    type ImageFit,
    MAX_ARTIST,
    MAX_BLOCK_TITLE,
    MAX_CAPTION,
    MAX_GALLERY_IMAGES,
    MAX_HEADER_TEXT,
    MAX_IMAGE_ALT,
    MAX_TEXT_BODY,
    MAX_TEXT_HEADING,
    TILE_SIZES,
    VIDEO_MODES,
    type BlockData,
    type BlockType,
    type EmbedMusicData,
    type GalleryData,
    type GalleryImage,
    type HeaderData,
    type ImageRatio,
    type MusicData,
    type TextData,
    type TileSize,
    type VideoData,
} from './block.js';

type Result<T> = { value: T } | { error: string };

function parseUrl(input: unknown): URL | null {
    if (typeof input !== "string" || !input.trim() || input.length > 500) return null;
    const raw = input.trim();
    try {
        const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
        return url.protocol === "https:" || url.protocol === "http:" ? url : null;
    } catch {
        return null;
    }
}

function host(url: URL) {
    return url.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/, "");
}

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID = /^\d{6,12}$/;
const SPOTIFY_ID = /^[A-Za-z0-9]{22}$/;
const SPOTIFY_KINDS = new Set(["track", "album", "playlist", "episode", "show", "artist"]);

/** YouTube (watch, youtu.be, shorts, embed, live) or Vimeo links to a provider + id. */
export function parseVideoUrl(input: unknown): Result<VideoData> {
    const url = parseUrl(input);
    if (!url) return { error: "Paste a YouTube or Vimeo link." };
    const h = host(url);
    const parts = url.pathname.split("/").filter(Boolean);

    if (h === "youtube.com" || h === "youtube-nocookie.com" || h === "youtu.be") {
        const id =
            h === "youtu.be" ? parts[0]
            : parts[0] === "watch" || parts.length === 0 ? url.searchParams.get("v")
            : ["shorts", "embed", "live", "v"].includes(parts[0] ?? "") ? parts[1]
            : null;
        if (id && YOUTUBE_ID.test(id)) {
            return { value: { provider: "youtube", embedId: id, url: `https://www.youtube.com/watch?v=${id}` } };
        }
        return { error: "That YouTube link doesn't point to a video." };
    }

    if (h === "vimeo.com" || h === "player.vimeo.com") {
        const id = [...parts].reverse().find((part) => VIMEO_ID.test(part));
        if (id) return { value: { provider: "vimeo", embedId: id, url: `https://vimeo.com/${id}` } };
        return { error: "That Vimeo link doesn't point to a video." };
    }

    return { error: "Only YouTube and Vimeo videos are supported for now." };
}

/** Spotify (track, album, playlist, episode, show, artist) or SoundCloud links to a provider + id. */
export function parseMusicUrl(input: unknown): Result<EmbedMusicData> {
    const url = parseUrl(input);
    if (!url) return { error: "Paste a Spotify or SoundCloud link." };
    const h = host(url);
    const parts = url.pathname.split("/").filter(Boolean);

    if (h === "open.spotify.com") {
        // Links can carry a locale segment first: /intl-en/track/<id>
        const start = parts[0]?.startsWith("intl-") ? 1 : parts[0] === "embed" ? 1 : 0;
        const kind = parts[start];
        const id = parts[start + 1];
        if (kind && SPOTIFY_KINDS.has(kind) && id && SPOTIFY_ID.test(id)) {
            return { value: { provider: "spotify", embedId: `${kind}/${id}`, url: `https://open.spotify.com/${kind}/${id}` } };
        }
        return { error: "That Spotify link isn't a track, album, playlist, artist or podcast." };
    }

    if (h === "soundcloud.com") {
        // soundcloud.com/<artist>/<track> or /<artist>/sets/<playlist>
        const valid = parts.length >= 2 && parts.every((part) => /^[A-Za-z0-9_-]+$/.test(part));
        if (valid) {
            const clean = `https://soundcloud.com/${parts.join("/")}`;
            return { value: { provider: "soundcloud", embedId: clean, url: clean } };
        }
        return { error: "That SoundCloud link doesn't point to a track or playlist." };
    }

    return { error: "Only Spotify and SoundCloud are supported for now." };
}

/** Images we uploaded ourselves (Cloudinary over https). */
const CLOUDINARY_IMAGE = /^https:\/\/res\.cloudinary\.com\/[A-Za-z0-9_-]+\/image\/upload\/[^\s"'<>]+$/;
/** Audio we uploaded ourselves (Cloudinary stores audio as "video" resources). */
const CLOUDINARY_AUDIO = /^https:\/\/res\.cloudinary\.com\/[A-Za-z0-9_-]+\/video\/upload\/[^\s"'<>]+$/;
/** Thumbnail and cover hosts of the video and music providers we support. */
const PROVIDER_IMAGE_HOSTS = /^(i\.ytimg\.com|img\.youtube\.com|i\.vimeocdn\.com|i\.scdn\.co|mosaic\.scdn\.co|image-cdn-[a-z]{2}\.spotifycdn\.com|i\d\.sndcdn\.com)$/;

/** A picture the page may show: one we stored, or a provider's own thumbnail. */
export function isStoredImage(url: string): boolean {
    if (url.length > 500) return false;
    if (CLOUDINARY_IMAGE.test(url)) return true;
    try {
        const parsed = new URL(url);
        return parsed.protocol === "https:" && PROVIDER_IMAGE_HOSTS.test(parsed.hostname) && !/["'<>\s]/.test(url);
    } catch {
        return false;
    }
}

/** An optional picture field (thumbnail, cover). Empty clears it. */
function parseOptionalImage(input: unknown, label: string): Result<string | undefined> {
    if (input === undefined || input === null || input === "") return { value: undefined };
    if (typeof input !== "string" || !isStoredImage(input)) return { error: `The ${label} image isn't valid. Pick it again.` };
    return { value: input };
}

function parseOptionalText(input: unknown, max: number, label: string): Result<string | undefined> {
    if (input === undefined || input === null) return { value: undefined };
    if (typeof input !== "string") return { error: `${label} must be text.` };
    const text = input.trim();
    if (text.length > max) return { error: `${label} can be up to ${max} characters.` };
    return { value: text || undefined };
}

/** An http(s) address a visitor can open, or undefined when empty. */
export function parseOptionalLink(input: unknown): Result<string | undefined> {
    if (input === undefined || input === null || input === "") return { value: undefined };
    const url = parseUrl(input);
    if (!url) return { error: "That link isn't a valid web address." };
    return { value: url.toString() };
}

export function parseVideo(body: Record<string, unknown>): Result<VideoData> {
    const video = parseVideoUrl(body.url);
    if ("error" in video) return video;
    const thumbnail = parseOptionalImage(body.thumbnail, "thumbnail");
    if ("error" in thumbnail) return thumbnail;
    if (body.mode !== undefined && !(VIDEO_MODES as readonly unknown[]).includes(body.mode)) {
        return { error: "Choose whether the video plays on your page or opens on its site." };
    }
    const duration = body.duration;
    if (duration !== undefined && duration !== null && (typeof duration !== "number" || !Number.isFinite(duration) || duration < 0 || duration > 86400)) {
        return { error: "Video length isn't valid." };
    }
    return {
        value: {
            ...video.value,
            ...(thumbnail.value && { thumbnail: thumbnail.value }),
            ...(typeof duration === "number" && duration > 0 && { duration: Math.round(duration) }),
            mode: body.mode === "linkOut" ? "linkOut" : "embed",
        },
    };
}

export function parseMusic(body: Record<string, unknown>): Result<MusicData> {
    const artist = parseOptionalText(body.artist, MAX_ARTIST, "Artist");
    if ("error" in artist) return artist;
    const cover = parseOptionalImage(body.cover, "cover");
    if ("error" in cover) return cover;
    const extra = { ...(artist.value && { artist: artist.value }), ...(cover.value && { cover: cover.value }) };

    if (body.source === "file") {
        if (typeof body.src !== "string" || body.src.length > 500 || !CLOUDINARY_AUDIO.test(body.src)) {
            return { error: "Upload an audio file first." };
        }
        return { value: { provider: "file", src: body.src, ...extra } };
    }
    const music = parseMusicUrl(body.url);
    if ("error" in music) return music;
    return { value: { ...music.value, ...extra } };
}

export function parseGallery(input: unknown): Result<GalleryImage[]> {
    if (!Array.isArray(input) || input.length === 0) return { error: "Add at least one photo." };
    if (input.length > MAX_GALLERY_IMAGES) return { error: `An image block can have up to ${MAX_GALLERY_IMAGES} photos.` };
    const images: GalleryImage[] = [];
    for (const item of input) {
        const url = (item as { url?: unknown })?.url;
        const alt = (item as { alt?: unknown })?.alt;
        if (typeof url !== "string" || url.length > 500 || !CLOUDINARY_IMAGE.test(url)) {
            return { error: "One of the photos isn't valid. Upload it again." };
        }
        if (alt !== undefined && (typeof alt !== "string" || alt.length > MAX_IMAGE_ALT)) {
            return { error: `Photo descriptions can be up to ${MAX_IMAGE_ALT} characters.` };
        }
        const cleanAlt = typeof alt === "string" ? alt.trim() : "";
        images.push(cleanAlt ? { url, alt: cleanAlt } : { url });
    }
    return { value: images };
}

function parseImageBlock(body: Record<string, unknown>): Result<GalleryData> {
    const images = parseGallery(body.images);
    if ("error" in images) return images;
    if (body.ratio !== undefined && !(IMAGE_RATIOS as readonly unknown[]).includes(body.ratio)) {
        return { error: "Choose a photo shape: square, portrait, 4:3 or wide." };
    }
    if (body.fit !== undefined && body.fit !== null && !(IMAGE_FITS as readonly unknown[]).includes(body.fit)) {
        return { error: "Photo fit must be fill or fit." };
    }
    const caption = parseOptionalText(body.caption, MAX_CAPTION, "Caption");
    if ("error" in caption) return caption;
    const link = parseOptionalLink(body.link);
    if ("error" in link) return link;
    return {
        value: {
            images: images.value,
            ratio: (body.ratio as ImageRatio | undefined) ?? "1:1",
            ...(body.fit === "fit" && { fit: "fit" as ImageFit }),
            ...(caption.value && { caption: caption.value }),
            ...(link.value && { link: link.value }),
        },
    };
}

export function parseText(input: unknown): Result<string> {
    if (typeof input !== "string" || !input.trim()) return { error: "Write something for this text block." };
    const body = input.trim().replace(/\r\n/g, "\n");
    if (body.length > MAX_TEXT_BODY) return { error: `Text can be up to ${MAX_TEXT_BODY} characters.` };
    return { value: body };
}

function parseTextBlock(body: Record<string, unknown>): Result<TextData> {
    const text = parseText(body.body);
    if ("error" in text) return text;
    const heading = parseOptionalText(body.heading, MAX_TEXT_HEADING, "Heading");
    if ("error" in heading) return heading;
    return { value: { ...(heading.value && { heading: heading.value }), body: text.value } };
}

function parseHeader(body: Record<string, unknown>): Result<HeaderData> {
    if (typeof body.text !== "string" || !body.text.trim()) return { error: "Write a name for this section." };
    const text = body.text.trim().replace(/\s+/g, " ");
    if (text.length > MAX_HEADER_TEXT) return { error: `A section name can be up to ${MAX_HEADER_TEXT} characters.` };
    const arrange = body.arrange;
    if (arrange !== undefined && arrange !== null && !(SECTION_ARRANGEMENTS as readonly unknown[]).includes(arrange)) {
        return { error: "Show the section's items stacked or side by side." };
    }
    return { value: { text, ...(arrange === "carousel" && { arrange: "carousel" as const }) } };
}

export function parseTitle(input: unknown): Result<string | undefined> {
    if (input === undefined || input === null) return { value: undefined };
    if (typeof input !== "string") return { error: "Title must be text." };
    const title = input.trim();
    if (title.length > MAX_BLOCK_TITLE) return { error: `Title can be up to ${MAX_BLOCK_TITLE} characters.` };
    return { value: title || undefined };
}

/** A grid tile size, or undefined (clear: back to the type's default). */
export function parseSize(input: unknown): Result<TileSize | undefined> {
    if (input === undefined || input === null || input === "") return { value: undefined };
    if (!(TILE_SIZES as readonly unknown[]).includes(input)) return { error: "Tile size must be 1x1, 2x1 or 2x2." };
    return { value: input as TileSize };
}

/** Compact or featured for media blocks; undefined (compact) for a cleared value or a type without layouts. */
export function parseLayout(type: BlockType, input: unknown): Result<BlockLayout | undefined> {
    if (input === undefined || input === null || input === "" || !LAYOUT_TYPES.includes(type)) return { value: undefined };
    if (!(BLOCK_LAYOUTS as readonly unknown[]).includes(input)) return { error: "Layout must be compact or featured." };
    return { value: input === "featured" ? "featured" : undefined };
}

export function isBlockType(value: unknown): value is BlockType {
    return typeof value === "string" && (BLOCK_TYPES as readonly string[]).includes(value);
}

/** Request fields that belong to each type's data, so an edit knows when content changed. */
export const DATA_FIELDS: Record<BlockType, string[]> = {
    video: ["url", "thumbnail", "duration", "mode"],
    music: ["source", "url", "src", "artist", "cover"],
    gallery: ["images", "ratio", "fit", "caption", "link"],
    text: ["heading", "body"],
    header: ["text", "arrange"],
};

/** The type-specific part of a request, checked and normalized. The request carries the whole content each time. */
export function parseBlockData(type: BlockType, body: Record<string, unknown>): Result<BlockData> {
    switch (type) {
        case "video":
            return parseVideo(body);
        case "music":
            return parseMusic(body);
        case "gallery":
            return parseImageBlock(body);
        case "text":
            return parseTextBlock(body);
        case "header":
            return parseHeader(body);
    }
}

export type PlacementInput = { placement: "top" | "bottom" } | { placement: "afterLink"; afterLinkId: string };

/** Placement fields from a request. Checking that the link exists and is the owner's happens in the use case. */
export function parsePlacement(placement: unknown, afterLinkId: unknown): { value: PlacementInput } | { error: string } {
    if (placement === "top" || placement === "bottom") return { value: { placement } };
    if (placement === "afterLink") {
        if (typeof afterLinkId !== "string" || !afterLinkId || afterLinkId.length > 100) {
            return { error: "Choose which link this block should follow." };
        }
        return { value: { placement, afterLinkId } };
    }
    return { error: "Placement must be top, afterLink or bottom." };
}
