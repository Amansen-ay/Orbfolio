import { MongooseBlockRepository } from '../../infrastructure/persistence/mongoose/blocks/mongooseBlockRepository.js';
import { AddBlock } from '../../application/blocks/useCases/addBlock.js';
import { UpdateBlock } from '../../application/blocks/useCases/updateBlock.js';
import { DeleteBlock } from '../../application/blocks/useCases/deleteBlock.js';
import { GetBlocks } from '../../application/blocks/useCases/getBlocks.js';
import { ReorderBlocks } from '../../application/blocks/useCases/reorderBlocks.js';
import { ArrangeBlocks } from '../../application/blocks/useCases/arrangeBlocks.js';
import { mongooseAddLinkRepository } from '../../infrastructure/persistence/mongoose/links/mongooseAddLinkRepository.js';

import { cloudinaryImageStore } from '../../infrastructure/storage/cloudinary.js';
import { FillVideoLengths } from '../../application/blocks/useCases/fillVideoLengths.js';
import { previewUrl } from '../media/mediaComposition.js';

export const blockRepository = new MongooseBlockRepository();
const linkRepository = new mongooseAddLinkRepository();
export const addBlock = new AddBlock(blockRepository, linkRepository, cloudinaryImageStore);
export const updateBlock = new UpdateBlock(blockRepository, linkRepository, cloudinaryImageStore);
export const deleteBlock = new DeleteBlock(blockRepository);
export const getBlocks = new GetBlocks(blockRepository);
export const reorderBlocks = new ReorderBlocks(blockRepository);
export const arrangeBlocks = new ArrangeBlocks(blockRepository, linkRepository);
export const fillVideoLengths = new FillVideoLengths(blockRepository, {
    lengthOf: async (url) => (await previewUrl.execute(url)).duration,
});
