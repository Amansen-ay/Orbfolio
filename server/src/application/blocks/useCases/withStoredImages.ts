import type { ImageStore } from '../../media/ports/imageStore.js';
import { resolveImage } from '../../media/resolveImage.js';

/** Copies outside pictures (video thumbnail, audio cover) into our storage before the request is checked. */
export async function withStoredImages(body: Record<string, unknown>, store: ImageStore): Promise<Record<string, unknown>> {
    const next = { ...body };
    for (const field of ["thumbnail", "cover"] as const) {
        if (field in next) next[field] = await resolveImage(next[field], store);
    }
    return next;
}
