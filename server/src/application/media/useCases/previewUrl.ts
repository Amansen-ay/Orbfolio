import type { MetadataFetcher } from '../ports/metadataFetcher.js';
import { parseMusicUrl, parseOptionalLink, parseVideoUrl } from '../../../domain/blocks/parseBlock.js';
import { AppError } from '../../errors/AppError.js';

export type UrlKind = "video" | "music" | "image" | "link";

/** What the editor fills in when a URL is pasted. Every field stays editable by the owner. */
export interface UrlPreview {
    kind: UrlKind;
    /** The address, normalized. */
    url: string;
    provider?: "youtube" | "vimeo" | "spotify" | "soundcloud";
    title?: string;
    artist?: string;
    thumbnail?: string;
    /** Seconds, when the provider says. */
    duration?: number;
    siteName?: string;
}

const IMAGE_PATH = /\.(png|jpe?g|webp|gif|avif)$/i;

function text(value: unknown, max = 120): string | undefined {
    if (typeof value !== "string") return undefined;
    const clean = value.replace(/\s+/g, " ").trim();
    return clean ? clean.slice(0, max) : undefined;
}

function httpsUrl(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;
    try {
        const url = new URL(value);
        return url.protocol === "https:" ? url.toString() : undefined;
    } catch {
        return undefined;
    }
}

/** Detects what a pasted URL is and fetches its title and picture (oEmbed for known services, Open Graph otherwise). */
export class PreviewUrl {
    constructor(private fetcher: MetadataFetcher) {}

    /** A YouTube video's length in seconds, read from its watch page, or undefined. */
    async youtubeLength(embedId: string): Promise<number | undefined> {
        if (!/^[\w-]{6,20}$/.test(embedId)) return undefined;
        const page = await this.fetcher.pageText(`https://www.youtube.com/watch?v=${embedId}`, 1_500_000);
        if (!page) return undefined;
        const seconds = page.text.match(/"lengthSeconds":"(\d+)"/)?.[1];
        if (seconds) return Number(seconds) || undefined;
        const iso = page.text.match(/itemprop="duration" content="PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?"/);
        if (!iso) return undefined;
        const total = Number(iso[1] ?? 0) * 3600 + Number(iso[2] ?? 0) * 60 + Number(iso[3] ?? 0);
        return total || undefined;
    }

    async execute(input: unknown): Promise<UrlPreview> {
        const parsed = parseOptionalLink(input);
        if ("error" in parsed || !parsed.value) throw new AppError("Paste a web address that starts with http:// or https://.", 400);
        const url = parsed.value;

        const video = parseVideoUrl(url);
        if ("value" in video) {
            const { provider, embedId, url: clean } = video.value;
            const endpoint =
                provider === "youtube"
                    ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(clean)}`
                    : `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(clean)}`;
            const data = await this.fetcher.oembed(endpoint);
            // YouTube's oEmbed has no length; its watch page does. Vimeo's oEmbed includes it.
            const duration =
                typeof data?.duration === "number" && data.duration > 0
                    ? Math.round(data.duration)
                    : provider === "youtube"
                      ? await this.youtubeLength(embedId)
                      : undefined;
            return {
                kind: "video",
                url: clean,
                provider,
                title: text(data?.title, 60),
                artist: text(data?.author_name, 60),
                // YouTube's oEmbed still is small; its hqdefault image is always there.
                thumbnail: provider === "youtube" ? `https://i.ytimg.com/vi/${embedId}/hqdefault.jpg` : httpsUrl(data?.thumbnail_url),
                ...(duration && { duration }),
            };
        }

        const music = parseMusicUrl(url);
        if ("value" in music) {
            const { provider, url: clean } = music.value;
            const endpoint =
                provider === "spotify"
                    ? `https://open.spotify.com/oembed?url=${encodeURIComponent(clean)}`
                    : `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(clean)}`;
            const data = await this.fetcher.oembed(endpoint);
            let title = text(data?.title, 60);
            let artist = text(data?.author_name, 60);
            // SoundCloud titles read "Track by Artist".
            if (provider === "soundcloud" && title && artist && title.endsWith(` by ${artist}`)) title = title.slice(0, -(artist.length + 4));
            return { kind: "music", url: clean, provider, title, artist, thumbnail: httpsUrl(data?.thumbnail_url) };
        }

        if (IMAGE_PATH.test(new URL(url).pathname)) {
            return { kind: "image", url, thumbnail: httpsUrl(url) };
        }

        const page = await this.fetcher.page(url);
        return {
            kind: "link",
            url,
            title: text(page?.title, 50),
            siteName: text(page?.siteName, 60),
            thumbnail: page?.image,
        };
    }
}
