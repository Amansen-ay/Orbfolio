import MongooseUserRepository from '../../infrastructure/persistence/mongoose/user/mongooseUserRepository.js';
import { GetSharePreview } from '../../application/share/useCases/getSharePreview.js';
import { ResvgShareCardRenderer } from '../../infrastructure/share/resvgShareCardRenderer.js';

export const getSharePreview = new GetSharePreview(new MongooseUserRepository(), new ResvgShareCardRenderer());
