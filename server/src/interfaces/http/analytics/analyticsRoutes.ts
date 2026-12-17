import { Router, type Request, type RequestHandler } from 'express';
import { authMiddleware } from '../middlewares/authenticationMiddleware.js';
import { tokenProvider } from '../../../compositions/user/userComposition.js';
import { getAnalytics, recordEvent } from '../../../compositions/analytics/analyticsComposition.js';

/** The signed-in user's id if the request carries a valid token; tracking works without one. */
function optionalViewerId(req: Request): string | undefined {
    const [bearer, token] = (req.headers.authorization ?? "").split(" ");
    if (bearer !== "Bearer" || !token) return undefined;
    try {
        return tokenProvider.verifyToken(token).userId;
    } catch {
        return undefined;
    }
}

/** Public: page views and link clicks. Always answers 204 so tracking can never break a page. */
function track(type: "view" | "click"): RequestHandler {
    return async (req, res) => {
        try {
            await recordEvent.execute({
                type,
                username: req.body?.username,
                linkId: req.body?.linkId,
                referrer: req.body?.referrer,
                ip: req.ip ?? "",
                userAgent: req.get("user-agent"),
                viewerId: optionalViewerId(req),
            });
        } catch (err) {
            console.error("Analytics event not recorded:", err);
        }
        res.status(204).end();
    };
}

const getMyAnalytics: RequestHandler = async (req, res, next) => {
    try {
        res.json(await getAnalytics.execute(req.user.userId, req.query.days, req.query.tz));
    } catch (err) {
        next(err);
    }
};

const router = Router();

router.post('/view', track("view"));
router.post('/click', track("click"));
router.get('/me', authMiddleware, getMyAnalytics);

export default router;
