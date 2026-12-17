import { Router, type NextFunction, type Request, type Response } from 'express';
import { authMiddleware } from '../middlewares/authenticationMiddleware.js';
import { blockImageUpload } from '../middlewares/uploadMiddleware.js';
import { addBlock, arrangeBlocks, deleteBlock, fillVideoLengths, getBlocks, reorderBlocks, updateBlock } from '../../../compositions/blocks/blockComposition.js';
import { uploadBlockImage } from '../../../infrastructure/storage/cloudinary.js';
import { AppError } from '../../../application/errors/AppError.js';

type Handler = (req: Request, res: Response) => Promise<void>;

/** Passes thrown errors to the shared error middleware. */
const handle = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => fn(req, res).catch(next);

function body(req: Request): Record<string, unknown> {
    return req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
}

const router = Router();
router.use(authMiddleware);

router.get('/', handle(async (req, res) => {
    const blocks = await getBlocks.execute(req.user.userId);
    res.json(blocks);
    // After answering: look up lengths for videos saved without one (shown on the next load).
    void fillVideoLengths.execute(blocks).catch(() => undefined);
}));

router.post('/', handle(async (req, res) => {
    res.status(201).json(await addBlock.execute({ userId: req.user.userId, body: body(req) }));
}));

// Before "/:id" so "order" isn't read as an id.
router.put('/order', handle(async (req, res) => {
    await reorderBlocks.execute(req.user.userId, body(req).ids);
    res.status(204).end();
}));

// The page layout editor: every block's placement and order at once.
router.put('/layout', handle(async (req, res) => {
    await arrangeBlocks.execute(req.user.userId, body(req).items, body(req).linkIds);
    res.status(204).end();
}));

/** Stores a gallery photo and returns its URL; the client adds it to a block when saving. */
router.post('/images', blockImageUpload, handle(async (req, res) => {
    if (!req.file) throw new AppError("Choose a photo to upload.", 400);
    res.status(201).json({ url: await uploadBlockImage(req.file.buffer) });
}));

router.patch<{ id: string }>('/:id', handle(async (req, res) => {
    res.json(await updateBlock.execute({ userId: req.user.userId, id: String(req.params.id), body: body(req) }));
}));

router.delete<{ id: string }>('/:id', handle(async (req, res) => {
    await deleteBlock.execute(req.user.userId, String(req.params.id));
    res.status(204).end();
}));

export default router;
