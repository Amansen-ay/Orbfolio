import type { FaviconCache } from '../../application/media/ports/faviconCache.js';
import type { FetchedImage } from '../../application/media/ports/metadataFetcher.js';

const FOUND_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MISSING_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 2000;

/** In-process cache, oldest entry dropped first. Enough for one server; swap for Redis when there are several. */
export class MemoryFaviconCache implements FaviconCache {
    private entries = new Map<string, { icon: FetchedImage | null; expires: number }>();

    get(host: string): FetchedImage | null | undefined {
        const entry = this.entries.get(host);
        if (!entry) return undefined;
        if (entry.expires < Date.now()) {
            this.entries.delete(host);
            return undefined;
        }
        return entry.icon;
    }

    set(host: string, icon: FetchedImage | null): void {
        if (this.entries.size >= MAX_ENTRIES) {
            const oldest = this.entries.keys().next().value;
            if (oldest !== undefined) this.entries.delete(oldest);
        }
        this.entries.set(host, { icon, expires: Date.now() + (icon ? FOUND_TTL_MS : MISSING_TTL_MS) });
    }
}
