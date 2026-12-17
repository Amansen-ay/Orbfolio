import { randomUUID } from 'node:crypto';
import type { BlockRepository } from '../ports/blockRepository.js';
import { MAX_BLOCKS, type Block } from '../../../domain/blocks/block.js';
import { isBlockType, parseBlockData, parseLayout, parsePlacement, parseSize, parseTitle } from '../../../domain/blocks/parseBlock.js';
import type { ImageStore } from '../../media/ports/imageStore.js';
import { withStoredImages } from './withStoredImages.js';
import type { AddLinkRepository } from '../../links/ports/addLinkRepository.js';
import { checkAnchor } from './checkAnchor.js';
import { AppError } from '../../errors/AppError.js';

export interface AddBlockInput {
    userId: string;
    body: Record<string, unknown>;
}

export class AddBlock {
    constructor(
        private blocks: BlockRepository,
        private links: AddLinkRepository,
        private images: ImageStore
    ) {}

    async execute({ userId, body: rawBody }: AddBlockInput): Promise<Block> {
        if (!isBlockType(rawBody.type)) {
            throw new AppError("Choose a block type: video, audio, image, text or section.", 400);
        }
        const body = await withStoredImages(rawBody, this.images);
        const type = rawBody.type;
        const title = parseTitle(body.title);
        if ("error" in title) throw new AppError(title.error, 400);
        const data = parseBlockData(type, body);
        const size = parseSize(body.size);
        if ("error" in size) throw new AppError(size.error, 400);
        const layout = parseLayout(type, body.layout);
        if ("error" in layout) throw new AppError(layout.error, 400);
        if ("error" in data) throw new AppError(data.error, 400);
        const placement = parsePlacement(body.placement ?? "bottom", body.afterLinkId);
        if ("error" in placement) throw new AppError(placement.error, 400);
        await checkAnchor(this.links, userId, placement.value);

        if ((await this.blocks.countByUserId(userId)) >= MAX_BLOCKS) {
            throw new AppError(`You can have up to ${MAX_BLOCKS} blocks.`, 400);
        }

        const now = new Date();
        return this.blocks.save({
            id: randomUUID(),
            userId,
            type,
            ...(title.value && { title: title.value }),
            data: data.value,
            ...placement.value,
            ...(size.value && { size: size.value }),
            ...(layout.value && { layout: layout.value }),
            order: await this.blocks.getNextOrder(userId),
            isActive: true,
            createdAt: now,
            updatedAt: now,
        });
    }
}
