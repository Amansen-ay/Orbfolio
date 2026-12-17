import type { BlockRepository } from '../ports/blockRepository.js';
import { AppError } from '../../errors/AppError.js';

/** Saves a new order. `ids` must be exactly the user's blocks, each once. */
export class ReorderBlocks {
    constructor(private blocks: BlockRepository) {}

    async execute(userId: string, ids: unknown): Promise<void> {
        if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) {
            throw new AppError("Send the block ids in their new order.", 400);
        }
        const owned = await this.blocks.findByUserId(userId);
        const ownedIds = new Set(owned.map((block) => block.id));
        const unique = new Set(ids as string[]);
        if (unique.size !== ids.length || unique.size !== ownedIds.size || [...unique].some((id) => !ownedIds.has(id))) {
            throw new AppError("The order must list each of your blocks exactly once.", 400);
        }
        await this.blocks.reorder(userId, ids as string[]);
    }
}
