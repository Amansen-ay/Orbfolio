import { createHash } from 'node:crypto';
import type { UserRepository } from '../../user/ports/userRepository.js';
import type { ShareCard, ShareCardRenderer } from '../ports/shareCardRenderer.js';
import { cardTheme } from '../cardTheme.js';

/** What a shared link shows before it's opened. */
export type SharePreview =
    | { status: "public"; card: ShareCard; title: string; description: string; /** Changes whenever the card would look different. */ version: string }
    | { status: "private" | "missing" };

const MAX_HEADLINE = 120;
const CACHE_LIMIT = 300;

function headlineOf(bio: string | undefined): string | undefined {
    const line = bio?.split(/\r?\n/).map((part) => part.trim()).find(Boolean);
    if (!line) return undefined;
    return line.length > MAX_HEADLINE ? `${line.slice(0, MAX_HEADLINE - 1).trimEnd()}…` : line;
}

/**
 * Share previews for public pages: title (the name), description (the headline) and a generated card image.
 * Private and missing pages reveal nothing. Rendered cards are kept in memory by version.
 */
export class GetSharePreview {
    private images = new Map<string, Buffer>();

    constructor(
        private users: UserRepository,
        private renderer: ShareCardRenderer
    ) {}

    async execute(username: string): Promise<SharePreview> {
        const user = await this.users.findByUsername(username.toLowerCase());
        if (!user || !user.username) return { status: "missing" };
        if (user.isPublic === false) return { status: "private" };

        const name = user.displayName?.trim() || [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username;
        const headline = headlineOf(user.bio);
        const card: ShareCard = {
            name,
            username: user.username,
            ...(headline && { headline }),
            ...(user.avatar && { avatarUrl: user.avatar }),
            theme: cardTheme(user.appearance),
        };
        const version = createHash("sha1").update(JSON.stringify(card)).digest("hex").slice(0, 10);
        return {
            status: "public",
            card,
            title: name,
            description: headline ?? `Links, videos and more from ${name} on Orbfolio.`,
            version,
        };
    }

    /** The card as a PNG, or null for a private or missing page. */
    async image(username: string): Promise<{ png: Buffer; version: string } | null> {
        const preview = await this.execute(username);
        if (preview.status !== "public") return null;
        const key = `${preview.card.username}:${preview.version}`;
        let png = this.images.get(key);
        if (!png) {
            png = await this.renderer.render(preview.card);
            if (this.images.size >= CACHE_LIMIT) {
                const oldest = this.images.keys().next().value;
                if (oldest !== undefined) this.images.delete(oldest);
            }
            this.images.set(key, png);
        }
        return { png, version: preview.version };
    }
}
