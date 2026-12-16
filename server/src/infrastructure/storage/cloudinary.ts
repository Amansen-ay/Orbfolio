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
