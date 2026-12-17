import type { FetchedImage } from './metadataFetcher.js';

/** Remembers each site's favicon (or that it has none) so a page with many links doesn't refetch them. */
export interface FaviconCache {
    /** undefined: never looked up (or expired); null: looked up, nothing found. */
    get(host: string): FetchedImage | null | undefined;
    set(host: string, icon: FetchedImage | null): void;
}
