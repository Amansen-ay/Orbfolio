import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
});

export function uploadAvatar(buffer: Buffer): Promise<string> {

    return new Promise((resolve, reject) => {

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "orbfolio/avatars",
                resource_type: "image",
            },
            (error, result) => {

                if (error) {
                    reject(error);
                    return;
                }

                if (!result) {
                    reject(new Error("Cloudinary upload failed"));
                    return;
                }

                resolve(result.secure_url);
            }
        );

        uploadStream.end(buffer);
    });
}

/** Uploads a profile banner, capped at 2400x1200 and compressed. Resolves to its https URL. */
export function uploadBanner(buffer: Buffer): Promise<string> {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "orbfolio/banners",
                resource_type: "image",
                transformation: [{ width: 2400, height: 1200, crop: "limit", quality: "auto" }],
            },
            (error, result) => {
                if (error) {
                    reject(error);
                    return;
                }
                if (!result) {
                    reject(new Error("Cloudinary upload failed"));
                    return;
                }
                resolve(result.secure_url);
            }
        );

        uploadStream.end(buffer);
    });
}

/** Uploads a gallery photo, capped at 1600px on the long side and compressed. Resolves to its https URL. */
export function uploadBlockImage(buffer: Buffer): Promise<string> {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "orbfolio/blocks",
                resource_type: "image",
                transformation: [{ width: 1600, height: 1600, crop: "limit", quality: "auto" }],
            },
            (error, result) => {
                if (error) {
                    reject(error);
                    return;
                }
                if (!result) {
                    reject(new Error("Cloudinary upload failed"));
                    return;
                }
                resolve(result.secure_url);
            }
        );

        uploadStream.end(buffer);
    });
}

/** Copies a picture from another site (e.g. a page's preview image). Cloudinary fetches it, not our server. */
export async function importRemoteImage(url: string): Promise<string> {
    const result = await cloudinary.uploader.upload(url, {
        folder: "orbfolio/thumbnails",
        resource_type: "image",
        transformation: [{ width: 1200, height: 1200, crop: "limit", quality: "auto" }],
    });
    return result.secure_url;
}

export const cloudinaryImageStore = { importRemote: importRemoteImage };

/** Uploads an audio file for an audio block. Cloudinary keeps audio as a "video" resource. */
export function uploadBlockAudio(buffer: Buffer): Promise<string> {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            { folder: "orbfolio/audio", resource_type: "video" },
            (error, result) => {
                if (error) {
                    reject(error);
                    return;
                }
                if (!result) {
                    reject(new Error("Cloudinary upload failed"));
                    return;
                }
                resolve(result.secure_url);
            }
        );
        uploadStream.end(buffer);
    });
}
