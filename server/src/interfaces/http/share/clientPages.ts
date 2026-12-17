import fs from 'node:fs';
import path from 'node:path';
import express, { Router } from 'express';
import { getSharePreview } from '../../../compositions/share/shareComposition.js';
import { RESERVED_USERNAMES } from '../../../domain/user/userConstants.js';
import { apiOrigin, injectTags, shareTags } from './shareTags.js';

const PROFILE_PATH = /^\/([a-z0-9._-]{1,40})\/?$/i;

/**
 * Production option: serve the built web app (CLIENT_DIST_DIR) from this server, with share tags added to the
 * HTML of every public page (/:username) so WhatsApp, Instagram and X show a proper preview. Every other app
 * route gets the plain index.html.
 */
export function clientPages(distDir: string): Router {
    const router = Router();
    const indexPath = path.join(distDir, "index.html");
    const indexHtml = fs.readFileSync(indexPath, "utf8");

    router.use(express.static(distDir, { index: false, maxAge: "1h" }));
    router.get(/.*/, async (req, res, next) => {
        if (req.method !== "GET" || !req.accepts("html")) return next();
        const match = req.path.match(PROFILE_PATH);
        const username = match?.[1]?.toLowerCase();
        if (!username || RESERVED_USERNAMES.has(username)) {
            res.type("html").send(indexHtml);
            return;
        }
        try {
            const preview = await getSharePreview.execute(username);
            res.type("html").send(injectTags(indexHtml, shareTags(preview, username, apiOrigin(`${req.protocol}://${req.get("host")}`))));
        } catch {
            res.type("html").send(indexHtml);
        }
    });
    return router;
}
