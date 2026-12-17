import type { Block } from '../../../domain/blocks/block.js';

/** One block's spot in a saved page layout. */
export type BlockArrangement = { id: string; order: number } & (
    | { placement: "top" | "bottom" }
    | { placement: "afterLink"; afterLinkId: string }
);

export interface BlockRepository {
    findByUserId(userId: string): Promise<Block[]>;
    findById(id: string): Promise<Block | null>;
    countByUserId(userId: string): Promise<number>;
    getNextOrder(userId: string): Promise<number>;
    save(block: Block): Promise<Block>;
    update(block: Block): Promise<Block>;
    delete(id: string): Promise<void>;
    deleteByUserId(userId: string): Promise<void>;
    /** Set `order` to the position in `ids` for the user's own blocks. */
    reorder(userId: string, ids: string[]): Promise<void>;
    /** Blocks that followed one link now follow another (or go to the top when there is none). */
    reanchor(userId: string, fromLinkId: string, toLinkId: string | null): Promise<void>;
    /** Set order and placement for the user's own blocks in one write. */
    arrange(userId: string, items: BlockArrangement[]): Promise<void>;
}
