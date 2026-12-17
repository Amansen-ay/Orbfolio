import { PreviewUrl } from '../../application/media/useCases/previewUrl.js';
import { GetFavicon } from '../../application/media/useCases/getFavicon.js';
import { HttpMetadataFetcher } from '../../infrastructure/media/httpMetadataFetcher.js';
import { MemoryFaviconCache } from '../../infrastructure/media/memoryFaviconCache.js';

const fetcher = new HttpMetadataFetcher();

export const previewUrl = new PreviewUrl(fetcher);
export const getFavicon = new GetFavicon(fetcher, new MemoryFaviconCache());
