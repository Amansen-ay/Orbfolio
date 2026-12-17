import {mongooseAddLinkRepository} from '../../infrastructure/persistence/mongoose/links/mongooseAddLinkRepository.js';
import {AddLink} from '../../application/links/useCases/addLink.js';
import {GetLinks} from '../../application/links/useCases/getLinks.js';
import {UpdateLink} from '../../application/links/useCases/updateLink.js';
import {DeleteLink} from '../../application/links/useCases/deleteLink.js';
import {ReorderLinks} from '../../application/links/useCases/reorderLinks.js';
import { cloudinaryImageStore } from '../../infrastructure/storage/cloudinary.js';
import { MongooseBlockRepository } from '../../infrastructure/persistence/mongoose/blocks/mongooseBlockRepository.js';

export const addLinkRepo = new mongooseAddLinkRepository();
export const addLink = new AddLink(addLinkRepo);
export const getLinks = new GetLinks(addLinkRepo);
export const updateLink = new UpdateLink(addLinkRepo, cloudinaryImageStore);
export const deleteLink = new DeleteLink(addLinkRepo, new MongooseBlockRepository());
export const reorderLinks = new ReorderLinks(addLinkRepo);