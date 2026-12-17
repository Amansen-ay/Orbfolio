import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns';
import net from 'node:net';
import type { LookupFunction } from 'node:net';
import type { FetchedImage, MetadataFetcher, PageMetadata } from '../../application/media/ports/metadataFetcher.js';

const TIMEOUT_MS = 5000;
const MAX_PAGE_BYTES = 512 * 1024;
const MAX_JSON_BYTES = 64 * 1024;
const MAX_IMAGE_BYTES = 200 * 1024;
/** Raw page text (e.g. a YouTube watch page) can be read further than a <head>, up to this cap. */
const MAX_TEXT_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const USER_AGENT = "OrbfolioBot/1.0 (+link preview)";

/** Addresses a server-side fetch must never reach: loopback, private networks, link-local, metadata endpoints... */
const BLOCKED = new net.BlockList();
for (const [network, prefix] of [
    ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
    ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24],
    ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) BLOCKED.addSubnet(network, prefix, "ipv4");
for (const [network, prefix] of [["::", 128], ["::1", 128], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8], ["2001:db8::", 32]] as const) {
    BLOCKED.addSubnet(network, prefix, "ipv6");
}

export function isPublicAddress(address: string): boolean {
    const family = net.isIP(address);
    if (family === 0) return false;
    // IPv4 written inside IPv6 (::ffff:10.0.0.1) is judged as IPv4.
    const mapped = address.toLowerCase().match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped?.[1]) return !BLOCKED.check(mapped[1], "ipv4");
    // NAT64 (64:ff9b::/96) carries an IPv4 address in its last 32 bits: judge that address.
    const nat64 = address.toLowerCase().match(/^64:ff9b::([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (nat64?.[1] && nat64[2]) {
        const high = Number.parseInt(nat64[1], 16);
        const low = Number.parseInt(nat64[2], 16);
        return !BLOCKED.check(`${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`, "ipv4");
    }
    return !BLOCKED.check(address, family === 4 ? "ipv4" : "ipv6");
}

/** DNS lookup that only hands back public addresses. Checked at connect time, so a DNS change can't slip past it. */
const safeLookup: LookupFunction = (hostname, options, callback) => {
    dns.lookup(hostname, { all: true, family: options.family as number | undefined }, (error, addresses) => {
        if (error) return callback(error, "", 4);
        const safe = addresses.filter((entry) => isPublicAddress(entry.address));
        // Connect only to public addresses; fail when there are none.
        if (safe.length === 0) {
            return callback(new Error("Blocked address"), "", 4);
        }
        if ((options as { all?: boolean }).all) return (callback as unknown as (e: null, a: typeof safe) => void)(null, safe);
        const first = safe[0]!;
        callback(null, first.address, first.family);
    });
};

type Fetched = { status: number; headers: http.IncomingHttpHeaders; body: Buffer; truncated: boolean };

/** One GET with no redirects followed, a time limit and a size cap. Only http(s) on the default ports. */
function getOnce(target: URL, accept: string, maxBytes: number): Promise<Fetched> {
    return new Promise((resolve, reject) => {
        if (target.protocol !== "https:" && target.protocol !== "http:") return reject(new Error("Unsupported protocol"));
        if (target.port && target.port !== "80" && target.port !== "443") return reject(new Error("Unsupported port"));
        if (target.username || target.password) return reject(new Error("Credentials in URL"));
        const host = target.hostname.replace(/^\[|\]$/g, "");
        if (net.isIP(host) && !isPublicAddress(host)) return reject(new Error("Blocked address"));

        const client = target.protocol === "https:" ? https : http;
        const request = client.get(
            target,
            { lookup: safeLookup, headers: { "user-agent": USER_AGENT, accept, "accept-language": "en" }, timeout: TIMEOUT_MS },
            (response) => {
                const chunks: Buffer[] = [];
                let size = 0;
                response.on("data", (chunk: Buffer) => {
                    size += chunk.length;
                    if (size > maxBytes) {
                        // Enough for the <head>; stop reading.
                        chunks.push(chunk.subarray(0, Math.max(0, chunk.length - (size - maxBytes))));
                        response.destroy();
                        resolve({ status: response.statusCode ?? 0, headers: response.headers, body: Buffer.concat(chunks), truncated: true });
                        return;
                    }
                    chunks.push(chunk);
                });
                response.on("end", () => resolve({ status: response.statusCode ?? 0, headers: response.headers, body: Buffer.concat(chunks), truncated: false }));
                response.on("error", reject);
            }
        );
        request.on("timeout", () => request.destroy(new Error("Timed out")));
        request.on("error", reject);
    });
}

/** GET with redirects followed by hand, each hop checked again. */
async function get(url: string, accept: string, maxBytes: number): Promise<Fetched & { url: URL }> {
    let target = new URL(url);
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
        const result = await getOnce(target, accept, maxBytes);
        const location = result.headers.location;
        if (result.status >= 300 && result.status < 400 && location) {
            target = new URL(location, target);
            continue;
        }
        return { ...result, url: target };
    }
    throw new Error("Too many redirects");
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'", nbsp: " " };

function decode(value: string): string {
    return value
        .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
        .replace(/&([a-z#0-9]+);/gi, (match, name: string) => ENTITIES[name.toLowerCase()] ?? match);
}

/** content of <meta property|name="key" content="..."> in either attribute order. */
function meta(html: string, keys: string[]): string | undefined {
    for (const key of keys) {
        const escaped = key.replace(/[.:]/g, "\\$&");
        const pattern = new RegExp(
            `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]*content=["']([^"']*)["'][^>]*>|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${escaped}["'][^>]*>`,
            "i"
        );
        const match = html.match(pattern);
        const value = match?.[1] ?? match?.[2];
        if (value?.trim()) return decode(value.trim());
    }
    return undefined;
}

export class HttpMetadataFetcher implements MetadataFetcher {
    async oembed(endpoint: string): Promise<Record<string, unknown> | null> {
        try {
            const result = await get(endpoint, "application/json", MAX_JSON_BYTES);
            if (result.status !== 200) return null;
            const data: unknown = JSON.parse(result.body.toString("utf8"));
            return data && typeof data === "object" && !Array.isArray(data) ? (data as Record<string, unknown>) : null;
        } catch {
            return null;
        }
    }

    async page(url: string): Promise<PageMetadata | null> {
        try {
            const result = await get(url, "text/html,application/xhtml+xml", MAX_PAGE_BYTES);
            if (result.status !== 200 || !String(result.headers["content-type"] ?? "").includes("html")) return null;
            const body = result.body.toString("utf8");
            const head = body.split(/<\/head>/i)[0] ?? body;
            const title = meta(head, ["og:title", "twitter:title"]) ?? decode(head.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() ?? "");
            const imageRaw = meta(head, ["og:image:secure_url", "og:image", "twitter:image", "twitter:image:src"]);
            let image: string | undefined;
            if (imageRaw) {
                try {
                    const resolved = new URL(imageRaw, result.url);
                    // Only https pictures; http ones are upgraded since most hosts serve both.
                    if (resolved.protocol === "http:") resolved.protocol = "https:";
                    if (resolved.protocol === "https:") image = resolved.toString();
                } catch {
                    image = undefined;
                }
            }
            return { title: title || undefined, siteName: meta(head, ["og:site_name", "application-name"]), image };
        } catch {
            return null;
        }
    }

    async pageText(url: string, maxBytes: number): Promise<{ text: string; url: string } | null> {
        try {
            const result = await get(url, "text/html,application/xhtml+xml", Math.min(maxBytes, MAX_TEXT_BYTES));
            if (result.status !== 200 || !String(result.headers["content-type"] ?? "").includes("html")) return null;
            return { text: result.body.toString("utf8"), url: result.url.toString() };
        } catch {
            return null;
        }
    }

    async image(url: string): Promise<FetchedImage | null> {
        try {
            const result = await get(url, "image/avif,image/webp,image/png,image/svg+xml,image/*;q=0.8,*/*;q=0.5", MAX_IMAGE_BYTES + 1);
            if (result.status !== 200 || result.truncated || result.body.length === 0) return null;
            const declared = String(result.headers["content-type"] ?? "").split(";")[0]!.trim().toLowerCase();
            // .ico files are often served as octet-stream; recognise them by their header bytes.
            const isIco = result.body.length > 4 && result.body.readUInt32BE(0) === 0x00000100;
            const contentType = declared.startsWith("image/") ? declared : isIco ? "image/x-icon" : "";
            if (!contentType) return null;
            return { data: result.body, contentType };
        } catch {
            return null;
        }
    }
}
