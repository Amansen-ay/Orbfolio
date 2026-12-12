export function normalizeUrl(rawUrl: string): string {
    const trimmed = rawUrl.trim();
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

    let url: URL;

    try {
        url = new URL(candidate);
    }
    catch {
        throw new Error("Invalid URL");
    }

    if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error("URL must use http or https.");
    }

    return url.toString();
}
