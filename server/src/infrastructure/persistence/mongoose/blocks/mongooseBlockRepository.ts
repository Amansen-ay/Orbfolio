import type { BlockArrangement, BlockRepository } from '../../../../application/blocks/ports/blockRepository.js';
import type { Block } from '../../../../domain/blocks/block.js';
import BlockModel from './blockModel.js';

/** Plain object without Mongoose internals. */
function toBlock(doc: Block): Block {
    return {
        id: doc.id,
        userId: doc.userId,
        type: doc.type,
        ...(doc.title && { title: doc.title }),
        data: doc.data,
        placement: doc.placement ?? "bottom",
        ...(doc.placement === "afterLink" && doc.afterLinkId && { afterLinkId: doc.afterLinkId }),
        ...(doc.size && { size: doc.size }),
        ...(doc.layout && { layout: doc.layout }),
        order: doc.order,
        isActive: doc.isActive,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
    };
}

export class MongooseBlockRepository implements BlockRepository {
    async findByUserId(userId: string): Promise<Block[]> {
        const docs = await BlockModel.find({ userId }).sort({ order: 1 }).lean<Block[]>();
        return docs.map(toBlock);
    }

    async findById(id: string): Promise<Block | null> {
        const doc = await BlockModel.findOne({ id }).lean<Block>();
        return doc ? toBlock(doc) : null;
    }

    countByUserId(userId: string): Promise<number> {
        return BlockModel.countDocuments({ userId });
    }

    async getNextOrder(userId: string): Promise<number> {
        const last = await BlockModel.findOne({ userId }).sort({ order: -1 }).lean<Block>();
        return last ? last.order + 1 : 1;
    }

    async save(block: Block): Promise<Block> {
        await BlockModel.create(block);
        return block;
    }

    async update(block: Block): Promise<Block> {
        const { title, afterLinkId, size, layout, ...rest } = block;
        // Cleared optional fields are removed rather than stored as empty.
        const unset: Record<string, 1> = {};
        if (!title) unset.title = 1;
        if (!afterLinkId) unset.afterLinkId = 1;
        if (!size) unset.size = 1;
        if (!layout) unset.layout = 1;
        const doc = await BlockModel.findOneAndUpdate(
            { id: block.id },
            { $set: { ...rest, ...(title && { title }), ...(afterLinkId && { afterLinkId }), ...(size && { size }), ...(layout && { layout }) }, ...(Object.keys(unset).length > 0 && { $unset: unset }) },
            { new: true }
        ).lean<Block>();
        if (!doc) throw new Error("Block not found");
        return toBlock(doc);
    }

    async delete(id: string): Promise<void> {
        await BlockModel.deleteOne({ id });
    }

    async deleteByUserId(userId: string): Promise<void> {
        await BlockModel.deleteMany({ userId });
    }

    async reanchor(userId: string, fromLinkId: string, toLinkId: string | null): Promise<void> {
        await BlockModel.updateMany(
            { userId, placement: "afterLink", afterLinkId: fromLinkId },
            toLinkId ? { $set: { afterLinkId: toLinkId } } : { $set: { placement: "top" }, $unset: { afterLinkId: 1 } }
        );
    }

    async arrange(userId: string, items: BlockArrangement[]): Promise<void> {
        if (items.length === 0) return;
        await BlockModel.bulkWrite(
            items.map((item) => ({
                updateOne: {
                    filter: { id: item.id, userId },
                    update:
                        item.placement === "afterLink"
                            ? { $set: { order: item.order, placement: item.placement, afterLinkId: item.afterLinkId, updatedAt: new Date() } }
                            : { $set: { order: item.order, placement: item.placement, updatedAt: new Date() }, $unset: { afterLinkId: 1 } },
                },
            }))
        );
    }

    async reorder(userId: string, ids: string[]): Promise<void> {
        await BlockModel.bulkWrite(
            ids.map((id, index) => ({
                updateOne: { filter: { id, userId }, update: { $set: { order: index + 1 } } },
            }))
        );
    }
}
