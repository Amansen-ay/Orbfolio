import { Router, type NextFunction, type Request, type Response } from 'express';
import { getSharePreview } from '../../../compositions/share/shareComposition.js';
import { apiOrigin, clientOrigin, shareTags } from './shareTags.js';
import { RESERVED_USERNAMES } from '../../../domain/user/userConstants.js';

type Handler = (req: Request, res: Response) => Promise<void>;
const handle = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => fn(req, res).catch(next);
const USERNAME = /^[a-z0-9._-]{1,40}$/i;

const router = Router();

/** The share card picture (1200x630 PNG). Cached by browsers and link-preview services. */
router.get('/:username/card.png', handle(async (req, res) => {
    const username = String(req.params.username);
    if (!USERNAME.test(username)) {
        res.status(404).end();
        return;
    }
    const card = await getSharePreview.image(username);
    if (!card) {
        res.status(404).end();
        return;
    }
    res.set({ "Cache-Control": "public, max-age=86400", "Cross-Origin-Resource-Policy": "cross-origin", ETag: `"${card.version}"` });
    res.type("png").send(card.png);
}));

/** Just the <head> tags, for whatever serves the web app's HTML to add to /:username pages. */
router.get('/:username/tags', handle(async (req, res) => {
    const username = String(req.params.username);
    if (!USERNAME.test(username)) {
        res.status(404).end();
        return;
    }
    // App pages (/dashboard, /login...) aren't profiles: no tags, the app keeps its own <title>.
    if (RESERVED_USERNAMES.has(username.toLowerCase())) {
        res.status(404).end();
        return;
    }
    const preview = await getSharePreview.execute(username);
    res.set("Cache-Control", "public, max-age=300");
    res.type("html").send(shareTags(preview, username, apiOrigin(`${req.protocol}://${req.get("host")}`)));
}));

/**
 * A page with the tags that forwards people to the real page. Crawlers read the tags; browsers move on at once.
 * Useful when the app's own host can't add tags itself.
 */
router.get('/:username', handle(async (req, res) => {
    const username = String(req.params.username);
    if (!USERNAME.test(username)) {
        res.status(404).end();
        return;
    }
    const preview = await getSharePreview.execute(username);
    const target = `${clientOrigin()}/${encodeURIComponent(username)}`;
    res.set("Cache-Control", "public, max-age=300");
    res.type("html").send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${shareTags(preview, username, apiOrigin(`${req.protocol}://${req.get("host")}`))}
    <meta http-equiv="refresh" content="0; url=${target}" />
  </head>
  <body><a href="${target}">Open the page</a></body>
</html>`);
}));

export default router;
