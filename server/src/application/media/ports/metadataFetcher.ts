/** What a web page says about itself in its Open Graph / meta tags. */
export interface PageMetadata {
    title?: string;
    siteName?: string;
    /** Absolute https URL of the page's preview picture. */
    image?: string;
}

/** A small picture read from the web (a favicon). */
export interface FetchedImage {
    data: Buffer;
    /** image/png, image/x-icon, image/svg+xml... */
    contentType: string;
}

/** Reads metadata from the web. Implementations must only reach public internet addresses. */
export interface MetadataFetcher {
    /** GET a provider's oEmbed endpoint (a fixed, trusted host) and return its JSON, or null. */
    oembed(endpoint: string): Promise<Record<string, unknown> | null>;
    /** Fetch an arbitrary public page and read its meta tags, or null when it can't be read. */
    page(url: string): Promise<PageMetadata | null>;
    /** The raw HTML of a public page (up to `maxBytes`) and the address it ended up at, or null. */
    pageText(url: string, maxBytes: number): Promise<{ text: string; url: string } | null>;
    /** A small image (up to 200KB) from a public address, or null when it isn't one. */
    image(url: string): Promise<FetchedImage | null>;
}
