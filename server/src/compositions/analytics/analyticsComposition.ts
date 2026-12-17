import MongooseUserRepository from '../../infrastructure/persistence/mongoose/user/mongooseUserRepository.js';
import { mongooseAddLinkRepository } from '../../infrastructure/persistence/mongoose/links/mongooseAddLinkRepository.js';
import { MongooseAnalyticsRepository } from '../../infrastructure/persistence/mongoose/analytics/mongooseAnalyticsRepository.js';
import { RecordEvent } from '../../application/analytics/useCases/recordEvent.js';
import { GetAnalytics } from '../../application/analytics/useCases/getAnalytics.js';

const analyticsRepository = new MongooseAnalyticsRepository();
const linkRepository = new mongooseAddLinkRepository();

// The visitor hash salt reuses the server secret, so visitor keys can't be recomputed from outside.
export const recordEvent = new RecordEvent(
    analyticsRepository,
    new MongooseUserRepository(),
    linkRepository,
    process.env.SECRET_KEY ?? ""
);
export const getAnalytics = new GetAnalytics(analyticsRepository, linkRepository);
