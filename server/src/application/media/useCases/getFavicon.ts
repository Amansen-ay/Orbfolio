import net from 'node:net';
import type { FaviconCache } from '../ports/faviconCache.js';
import type { FetchedImage, MetadataFetcher } from '../ports/metadataFetcher.js';

/** Hosts we never look up: our own machine and local names. The fetcher also refuses private addresses. */
const LOCAL_HOST = /^(localhost|.*\.local|.*\.internal|.*\.localhost)$/i;

/** The site behind a link, e.g. "https://www.example.com/a/b" → "www.example.com". Null when it isn't a public web host. */
export function faviconHost(input: unknown): string | null {
    if (typeof input !== "string" || input.length > 2000) return null;
    try {
        const url = new URL(input.includes("://") ? input : `https://${input}`);
        if (url.protocol !== "https:" && url.protocol !== "http:") return null;
        const host = url.hostname.toLowerCase();
        if (!host.includes(".") || net.isIP(host.replace(/^\[|\]$/g, "")) || LOCAL_HOST.test(host)) return null;
        return host;
    } catch {
        return null;
    }
}

/** <link rel="...icon..." href="..."> tags in a page head, best first: big apple-touch icons, then sized icons, then any. */
function iconLinks(html: string, base: string): string[] {
    const head = html.split(/<\/head>/i)[0] ?? html;
    const found: { href: string; score: number }[] = [];
    for (const tag of head.match(/<link\b[^>]*>/gi) ?? []) {
        const rel = tag.match(/\brel=["']([^"']+)["']/i)?.[1]?.toLowerCase() ?? "";
        if (!/\bicon\b|apple-touch-icon/.test(rel) || /mask-icon/.test(rel)) continue;
        const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
        if (!href || href.startsWith("data:")) continue;
        const size = Number(tag.match(/\bsizes=["'](\d+)x\d+["']/i)?.[1] ?? 0);
        const score = (rel.includes("apple-touch-icon") ? 180 : size || 16) + (/\.svg(\?|$)/i.test(href) ? 40 : 0);
        try {
            const resolved = new URL(href.replace(/&amp;/g, "&"), base);
            if (resolved.protocol === "http:") resolved.protocol = "https:";
            if (resolved.protocol === "https:") found.push({ href: resolved.toString(), score });
        } catch {
            // Unusable href: skip it.
        }
    }
    return found.sort((a, b) => b.score - a.score).map((item) => item.href);
}

/**
 * A site's favicon: the icons its home page declares, then /favicon.ico, then a public favicon service.
 * Results (including "none") are cached per host.
 */
export class GetFavicon {
    constructor(
        private fetcher: MetadataFetcher,
        private cache: FaviconCache
    ) {}

    /** True when the answer is already known, so serving it costs no outbound request. */
    isCached(host: string): boolean {
        return this.cache.get(host) !== undefined;
    }

    async execute(host: string): Promise<FetchedImage | null> {
        const cached = this.cache.get(host);
        if (cached !== undefined) return cached;
        const icon = await this.lookUp(host);
        this.cache.set(host, icon);
        return icon;
    }

    private async lookUp(host: string): Promise<FetchedImage | null> {
        const home = `https://${host}/`;
        const page = await this.fetcher.pageText(home, 256 * 1024);
        const candidates = [...(page ? iconLinks(page.text, page.url).slice(0, 3) : []), `https://${host}/favicon.ico`];
        for (const candidate of candidates) {
            const icon = await this.fetcher.image(candidate);
            if (icon) return icon;
        }
        // Fallback service. It answers 404 (with a generic globe) for sites it doesn't know, which counts as "none".
        return this.fetcher.image(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`);
    }
}
