import type { BlockRepository, BlockArrangement } from '../ports/blockRepository.js';
import type { AddLinkRepository } from '../../links/ports/addLinkRepository.js';
import { parsePlacement } from '../../../domain/blocks/parseBlock.js';
import { AppError } from '../../errors/AppError.js';

/**
 * Saves the whole page layout from the layout editor in one go: where each block sits and its order.
 * `items` must list each of the user's blocks exactly once, in page order. `linkIds`, when sent, is the
 * new link order and must list each of the user's links exactly once.
 */
export class ArrangeBlocks {
    constructor(
        private blocks: BlockRepository,
        private links: AddLinkRepository
    ) {}

    async execute(userId: string, items: unknown, linkOrder?: unknown): Promise<void> {
        if (!Array.isArray(items)) throw new AppError("Send your blocks in page order.", 400);

        const [owned, ownLinks] = await Promise.all([this.blocks.findByUserId(userId), this.links.findLinksByUserId(userId)]);
        const ownedIds = new Set(owned.map((block) => block.id));
        const linkIds = new Set(ownLinks.map((link) => link.id));
        const seen = new Set<string>();
        const arrangement: BlockArrangement[] = [];

        for (const item of items) {
            if (!item || typeof item !== "object") throw new AppError("Each item needs an id and a placement.", 400);
            const { id, placement, afterLinkId } = item as Record<string, unknown>;
            if (typeof id !== "string" || !ownedIds.has(id) || seen.has(id)) {
                throw new AppError("The layout must list each of your blocks exactly once.", 400);
            }
            seen.add(id);

            const parsed = parsePlacement(placement, afterLinkId);
            if ("error" in parsed) throw new AppError(parsed.error, 400);
            if (parsed.value.placement === "afterLink" && !linkIds.has(parsed.value.afterLinkId)) {
                throw new AppError("One of the links in your layout doesn't exist anymore. Reload and try again.", 400);
            }
            arrangement.push({ id, order: arrangement.length + 1, ...parsed.value });
        }

        if (seen.size !== ownedIds.size) throw new AppError("The layout must list each of your blocks exactly once.", 400);

        if (linkOrder !== undefined) {
            const ids = Array.isArray(linkOrder) ? (linkOrder as unknown[]) : null;
            const unique = new Set(ids);
            if (!ids || ids.some((id) => typeof id !== "string" || !linkIds.has(id)) || unique.size !== ids.length || unique.size !== linkIds.size) {
                throw new AppError("The layout must list each of your links exactly once. Reload and try again.", 400);
            }
            if (ids.length > 0) await this.links.reorderLinks((ids as string[]).map((id, index) => ({ id, order: index + 1 })));
        }
        await this.blocks.arrange(userId, arrangement);
    }
}
