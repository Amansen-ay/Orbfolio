import { Router, type NextFunction, type Request, type Response } from 'express';
import { authMiddleware } from '../middlewares/authenticationMiddleware.js';
import { blockAudioUpload } from '../middlewares/uploadMiddleware.js';
import { getFavicon, previewUrl } from '../../../compositions/media/mediaComposition.js';
import { faviconHost } from '../../../application/media/useCases/getFavicon.js';
import { uploadBlockAudio } from '../../../infrastructure/storage/cloudinary.js';
import { AppError } from '../../../application/errors/AppError.js';

type Handler = (req: Request, res: Response) => Promise<void>;
const handle = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => fn(req, res).catch(next);

/** At most `limit` previews per user per minute: each one makes outbound requests. */
const PREVIEW_LIMIT = 20;
const previewHits = new Map<string, number[]>();
function allowPreview(userId: string): boolean {
    const now = Date.now();
    const recent = (previewHits.get(userId) ?? []).filter((time) => now - time < 60_000);
    if (recent.length >= PREVIEW_LIMIT) {
        previewHits.set(userId, recent);
        return false;
    }
    recent.push(now);
    previewHits.set(userId, recent);
    if (previewHits.size > 5000) previewHits.clear();
    return true;
}

/** Favicon lookups that miss the cache, per visitor IP per minute (cache hits are free). */
const FAVICON_LIMIT = 60;
const faviconHits = new Map<string, number[]>();
function allowFaviconLookup(ip: string): boolean {
    const now = Date.now();
    const recent = (faviconHits.get(ip) ?? []).filter((time) => now - time < 60_000);
    if (recent.length >= FAVICON_LIMIT) return false;
    recent.push(now);
    faviconHits.set(ip, recent);
    if (faviconHits.size > 10_000) faviconHits.clear();
    return true;
}

const router = Router();

/**
 * Public: a link's site icon, for buttons on public pages and in the editor. ?url=<link address>.
 * 404 when the site has none (the page shows a globe). Served from our origin so visitors' browsers never
 * contact the linked sites, and locked down so an SVG icon can't run anything if opened directly.
 */
router.get('/favicon', handle(async (req, res) => {
    const host = faviconHost(req.query.url);
    if (!host) throw new AppError("Give a web address in ?url=.", 400);
    if (!getFavicon.isCached(host) && !allowFaviconLookup(req.ip ?? "unknown")) throw new AppError("Too many requests. Try again in a minute.", 429);
    const icon = await getFavicon.execute(host);
    res.set({
        "Cache-Control": icon ? "public, max-age=604800, stale-while-revalidate=86400" : "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        "Cross-Origin-Resource-Policy": "cross-origin",
    });
    if (!icon) {
        res.status(404).end();
        return;
    }
    res.type(icon.contentType).send(icon.data);
}));

router.use(authMiddleware);

/** What a pasted URL is, with its title and picture, for the editor to fill in. */
router.post('/preview', handle(async (req, res) => {
    if (!allowPreview(req.user.userId)) throw new AppError("Too many link previews. Wait a minute and try again.", 429);
    res.json(await previewUrl.execute(req.body?.url));
}));

/** Stores an audio file for an audio block and returns its URL. */
router.post('/audio', blockAudioUpload, handle(async (req, res) => {
    if (!req.file) throw new AppError("Choose an audio file to upload.", 400);
    res.status(201).json({ url: await uploadBlockAudio(req.file.buffer) });
}));

export default router;
