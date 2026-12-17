import multer from "multer";
import type { RequestHandler } from "express";
import { AppError } from "../../../application/errors/AppError.js";

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_AVATAR_BYTES, files: 1 },
    fileFilter: (_req, file, done) => {
        if (AVATAR_TYPES.includes(file.mimetype)) done(null, true);
        else done(new AppError("Profile photo must be a JPG, PNG, WebP or GIF image.", 400));
    },
});

/** Reads an optional "avatar" image (max 5 MB). Upload problems become 400 errors with a clear message. */
export const avatarUpload: RequestHandler = (req, res, next) => {
    upload.single("avatar")(req, res, (err: unknown) => {
        if (!err) return next();
        if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
            return next(new AppError("Profile photo must be 5 MB or smaller.", 400));
        }
        if (err instanceof AppError) return next(err);
        return next(new AppError("Couldn't read the uploaded image.", 400));
    });
};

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

const blockImageMulter = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_BANNER_BYTES, files: 1 },
    fileFilter: (_req, file, done) => {
        if (BANNER_TYPES.includes(file.mimetype)) done(null, true);
        else done(new AppError("Photos must be JPG, PNG, WebP or GIF images.", 400));
    },
});

/** Reads one "image" for a gallery block (max 5 MB). */
export const blockImageUpload: RequestHandler = (req, res, next) => {
    blockImageMulter.single("image")(req, res, (err: unknown) => {
        if (!err) return next();
        if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
            return next(new AppError("Each photo must be 5 MB or smaller.", 400));
        }
        if (err instanceof AppError) return next(err);
        return next(new AppError("Couldn't read the uploaded image.", 400));
    });
};

export const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const AUDIO_TYPES = ["audio/mpeg", "audio/mp3", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/ogg", "audio/wav", "audio/x-wav", "audio/webm", "audio/flac"];

const blockAudioMulter = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_AUDIO_BYTES, files: 1 },
    fileFilter: (_req, file, done) => {
        if (AUDIO_TYPES.includes(file.mimetype)) done(null, true);
        else done(new AppError("Audio must be an MP3, M4A, AAC, OGG, WAV, WebM or FLAC file.", 400));
    },
});

/** Reads one "audio" file for an audio block (max 15 MB). */
export const blockAudioUpload: RequestHandler = (req, res, next) => {
    blockAudioMulter.single("audio")(req, res, (err: unknown) => {
        if (!err) return next();
        if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
            return next(new AppError("Audio files must be 15 MB or smaller.", 400));
        }
        if (err instanceof AppError) return next(err);
        return next(new AppError("Couldn't read the uploaded audio file.", 400));
    });
};
