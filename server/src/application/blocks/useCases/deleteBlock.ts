import type { BlockRepository } from '../ports/blockRepository.js';
import { AppError } from '../../errors/AppError.js';

export class DeleteBlock {
    constructor(private blocks: BlockRepository) {}

    async execute(userId: string, id: string): Promise<void> {
        const block = await this.blocks.findById(id);
        if (!block || block.userId !== userId) throw new AppError("Block not found.", 404);
        await this.blocks.delete(id);
    }
}
