/** One visit to a public page, or one click on one of its links. */
export type AnalyticsEventType = "view" | "click";

export type DeviceType = "mobile" | "tablet" | "desktop";

export interface AnalyticsEvent {
    id: string;
    /** The user whose public page it was. */
    ownerId: string;
    type: AnalyticsEventType;
    /** Clicks only: which link. */
    linkId?: string;
    device: DeviceType;
    /** Where the visitor came from: a hostname such as "instagram.com", or "direct". */
    source: string;
    /**
     * Anonymous visitor key for counting unique visitors: a salted hash of IP and browser that
     * changes every day. The IP itself is never stored.
     */
    visitor: string;
    createdAt: Date;
}

/** Ranges the analytics page offers, in days. */
export const ANALYTICS_RANGES = [7, 30, 90] as const;
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];

/** Events older than this are deleted automatically. */
export const ANALYTICS_RETENTION_DAYS = 400;

/** The same visitor opening the page again within this window counts as one view. */
export const VIEW_DEDUPE_MINUTES = 30;

/** Device type from a User-Agent header. Good enough for a breakdown chart. */
export function deviceFromUserAgent(userAgent: string | undefined): DeviceType {
    const ua = (userAgent ?? "").toLowerCase();
    if (/ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/.test(ua)) return "tablet";
    if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/.test(ua)) return "mobile";
    return "desktop";
}

/** A referrer URL reduced to its hostname ("l.instagram.com" -> "instagram.com"), or "direct". */
export function sourceFromReferrer(referrer: unknown, ownHost?: string): string {
    if (typeof referrer !== "string" || !referrer) return "direct";
    try {
        const host = new URL(referrer).hostname.toLowerCase().replace(/^(www|m|l|lm)\./, "");
        if (!host || host === ownHost) return "direct";
        return host.slice(0, 100);
    } catch {
        return "direct";
    }
}
