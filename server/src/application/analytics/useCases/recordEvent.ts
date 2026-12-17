import { createHash, randomUUID } from 'node:crypto';
import type { AnalyticsRepository } from '../ports/analyticsRepository.js';
import type { UserRepository } from '../../user/ports/userRepository.js';
import type { AddLinkRepository } from '../../links/ports/addLinkRepository.js';
import {
    VIEW_DEDUPE_MINUTES,
    deviceFromUserAgent,
    sourceFromReferrer,
} from '../../../domain/analytics/analyticsEvent.js';

export interface RecordEventInput {
    type: "view" | "click";
    username: unknown;
    linkId?: unknown;
    referrer?: unknown;
    ip: string;
    userAgent?: string;
    /** Signed-in viewer, if any: owners looking at their own page aren't counted. */
    viewerId?: string;
}

/**
 * Records a page view or link click for a public page. Quietly ignores anything that shouldn't
 * count (unknown or private pages, the owner's own visits, repeat views) so the public page never
 * sees an error from tracking.
 */
export class RecordEvent {
    constructor(
        private analytics: AnalyticsRepository,
        private users: UserRepository,
        private links: AddLinkRepository,
        private salt: string
    ) {}

    async execute(input: RecordEventInput): Promise<void> {
        if (typeof input.username !== "string" || !input.username || input.username.length > 30) return;

        const owner = await this.users.findByUsername(input.username.toLowerCase());
        if (!owner || owner.isPublic === false) return;
        if (input.viewerId && input.viewerId === owner.id) return;

        // Anonymous and rotating: the same person gets a new key every day, and the IP isn't kept.
        const day = new Date().toISOString().slice(0, 10);
        const visitor = createHash("sha256")
            .update(`${this.salt}|${day}|${owner.id}|${input.ip}|${input.userAgent ?? ""}`)
            .digest("hex")
            .slice(0, 32);

        let linkId: string | undefined;
        if (input.type === "click") {
            if (typeof input.linkId !== "string" || !input.linkId) return;
            const link = await this.links.findLinkById(input.linkId);
            if (!link || link.userId !== owner.id || !link.isActive) return;
            linkId = link.id;
        } else {
            const since = new Date(Date.now() - VIEW_DEDUPE_MINUTES * 60 * 1000);
            if (await this.analytics.hasRecentView(owner.id, visitor, since)) return;
        }

        await this.analytics.save({
            id: randomUUID(),
            ownerId: owner.id,
            type: input.type,
            ...(linkId && { linkId }),
            device: deviceFromUserAgent(input.userAgent),
            source: sourceFromReferrer(input.referrer),
            visitor,
            createdAt: new Date(),
        });
    }
}
