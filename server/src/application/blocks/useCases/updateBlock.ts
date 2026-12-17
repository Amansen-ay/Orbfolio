import type { BlockRepository } from '../ports/blockRepository.js';
import type { Block } from '../../../domain/blocks/block.js';
import { DATA_FIELDS, parseBlockData, parseLayout, parsePlacement, parseSize, parseTitle } from '../../../domain/blocks/parseBlock.js';
import type { ImageStore } from '../../media/ports/imageStore.js';
import { withStoredImages } from './withStoredImages.js';
import type { AddLinkRepository } from '../../links/ports/addLinkRepository.js';
import { checkAnchor } from './checkAnchor.js';
import { AppError } from '../../errors/AppError.js';

export interface UpdateBlockInput {
    userId: string;
    id: string;
    body: Record<string, unknown>;
}

/** Changes a block's title, visibility, placement or content. The type can't change: delete and add instead. */
export class UpdateBlock {
    constructor(
        private blocks: BlockRepository,
        private links: AddLinkRepository,
        private images: ImageStore
    ) {}

    async execute({ userId, id, body: rawBody }: UpdateBlockInput): Promise<Block> {
        const block = await this.blocks.findById(id);
        // Same answer for "missing" and "someone else's", so ids can't be probed.
        if (!block || block.userId !== userId) throw new AppError("Block not found.", 404);
        const body = await withStoredImages(rawBody, this.images);

        if ("title" in body) {
            const title = parseTitle(body.title);
            if ("error" in title) throw new AppError(title.error, 400);
            block.title = title.value;
        }

        if (body.isActive !== undefined) {
            if (typeof body.isActive !== "boolean") throw new AppError("isActive must be true or false.", 400);
            block.isActive = body.isActive;
        }

        if ("placement" in body) {
            const placement = parsePlacement(body.placement, body.afterLinkId);
            if ("error" in placement) throw new AppError(placement.error, 400);
            await checkAnchor(this.links, userId, placement.value);
            block.placement = placement.value.placement;
            block.afterLinkId = placement.value.placement === "afterLink" ? placement.value.afterLinkId : undefined;
        }

        if ("size" in body) {
            const size = parseSize(body.size);
            if ("error" in size) throw new AppError(size.error, 400);
            block.size = size.value;
        }

        if ("layout" in body) {
            const layout = parseLayout(block.type, body.layout);
            if ("error" in layout) throw new AppError(layout.error, 400);
            block.layout = layout.value;
        }

        const touchesContent = DATA_FIELDS[block.type].some((field) => field in body);
        if (touchesContent) {
            const data = parseBlockData(block.type, body);
            if ("error" in data) throw new AppError(data.error, 400);
            block.data = data.value;
        }

        block.updatedAt = new Date();
        return this.blocks.update(block);
    }
}
