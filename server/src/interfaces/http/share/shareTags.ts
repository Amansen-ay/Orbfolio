import type { SharePreview } from '../../../application/share/useCases/getSharePreview.js';

function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

/** Where crawlers find the card image: this API's public address. */
export function apiOrigin(fallback: string): string {
    return (process.env.PUBLIC_API_URL ?? fallback).replace(/\/+$/, "");
}

/** Where the public pages live (the web app). */
export function clientOrigin(): string {
    return (process.env.CLIENT_URL ?? "http://localhost:5173").replace(/\/+$/, "");
}

/**
 * Open Graph and Twitter tags for a public page. Private and missing pages get generic Orbfolio tags, so a
 * shared link never reveals more than the page itself would.
 */
export function shareTags(preview: SharePreview, username: string, api: string): string {
    const pageUrl = `${clientOrigin()}/${encodeURIComponent(username)}`;
    if (preview.status !== "public") {
        return [
            `<title>Orbfolio</title>`,
            `<meta property="og:site_name" content="Orbfolio" />`,
            `<meta property="og:title" content="Orbfolio" />`,
            `<meta property="og:description" content="Links, videos and more, on one page." />`,
            `<meta name="robots" content="noindex" />`,
        ].join("\n    ");
    }
    const image = `${api}/share/${encodeURIComponent(preview.card.username)}/card.png?v=${preview.version}`;
    const title = escapeHtml(preview.title);
    const description = escapeHtml(preview.description);
    return [
        `<title>${title} (@${escapeHtml(preview.card.username)}) | Orbfolio</title>`,
        `<meta name="description" content="${description}" />`,
        `<link rel="canonical" href="${escapeHtml(pageUrl)}" />`,
        `<meta property="og:type" content="profile" />`,
        `<meta property="og:site_name" content="Orbfolio" />`,
        `<meta property="og:url" content="${escapeHtml(pageUrl)}" />`,
        `<meta property="og:title" content="${title}" />`,
        `<meta property="og:description" content="${description}" />`,
        `<meta property="og:image" content="${escapeHtml(image)}" />`,
        `<meta property="og:image:secure_url" content="${escapeHtml(image)}" />`,
        `<meta property="og:image:type" content="image/png" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:image:alt" content="${title} on Orbfolio" />`,
        `<meta property="profile:username" content="${escapeHtml(preview.card.username)}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${title}" />`,
        `<meta name="twitter:description" content="${description}" />`,
        `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    ].join("\n    ");
}

/** Puts the tags into an index.html in place of its own <title>. */
export function injectTags(html: string, tags: string): string {
    const withoutTitle = html.replace(/<title>[\s\S]*?<\/title>/i, "");
    return withoutTitle.replace(/<\/head>/i, `    ${tags}\n  </head>`);
}
