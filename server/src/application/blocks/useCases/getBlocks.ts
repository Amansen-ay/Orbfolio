import type { BlockRepository } from '../ports/blockRepository.js';
import type { Block } from '../../../domain/blocks/block.js';

/** The owner's blocks, hidden ones included, in page order. */
export class GetBlocks {
    constructor(private blocks: BlockRepository) {}

    execute(userId: string): Promise<Block[]> {
        return this.blocks.findByUserId(userId);
    }
}
