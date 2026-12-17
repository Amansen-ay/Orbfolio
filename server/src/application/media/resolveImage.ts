import type { ImageStore } from './ports/imageStore.js';
import { isStoredImage } from '../../domain/blocks/parseBlock.js';
import { AppError } from '../errors/AppError.js';

/**
 * A thumbnail or cover from a request. Our own uploads and provider thumbnails pass as they are;
 * any other https picture (e.g. a page's Open Graph image) is copied to our storage first.
 * Anything else is returned untouched for the domain parser to reject.
 */
export async function resolveImage(input: unknown, store: ImageStore): Promise<unknown> {
    if (typeof input !== "string" || !input || isStoredImage(input)) return input;
    let url: URL;
    try {
        url = new URL(input);
    } catch {
        return input;
    }
    if (url.protocol !== "https:" || input.length > 1000) return input;
    try {
        return await store.importRemote(url.toString());
    } catch {
        throw new AppError("Couldn't load that picture. Try another one or upload it.", 400);
    }
}
