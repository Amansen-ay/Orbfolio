import multer from "multer";
import type { RequestHandler } from "express";
import { AppError } from "../../../application/errors/AppError.js";

export const upload = multer({
    storage: multer.memoryStorage(),
});

export const MAX_BANNER_BYTES = 5 * 1024 * 1024;
const BANNER_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const bannerMulter = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_BANNER_BYTES, files: 1 },
    fileFilter: (_req, file, done) => {
        if (BANNER_TYPES.includes(file.mimetype)) done(null, true);
        else done(new AppError("Banner must be a JPG, PNG, WebP or GIF image.", 400));
    },
});

/** Reads one "banner" image (max 5 MB). Upload problems become 400 errors with a clear message. */
export const bannerUpload: RequestHandler = (req, res, next) => {
    bannerMulter.single("banner")(req, res, (err: unknown) => {
        if (!err) return next();
        if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
            return next(new AppError("Banner image must be 5 MB or smaller.", 400));
        }
        if (err instanceof AppError) return next(err);
        return next(new AppError("Couldn't read the uploaded image.", 400));
    });
};
