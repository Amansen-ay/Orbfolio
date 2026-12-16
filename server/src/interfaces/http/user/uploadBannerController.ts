import type { Request, Response, NextFunction } from "express";
import { uploadBanner } from "../../../infrastructure/storage/cloudinary.js";
import { AppError } from "../../../application/errors/AppError.js";

/**
 * Stores a banner image and returns its URL. It isn't attached to the profile here:
 * the client puts the URL in the appearance it saves, so cancelling an edit changes nothing.
 */
const UploadBannerController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.file) {
            throw new AppError("Choose an image to upload.", 400);
        }
        const url = await uploadBanner(req.file.buffer);
        res.status(201).json({ url });
    } catch (err: unknown) {
        next(err);
    }
};

export default UploadBannerController;
