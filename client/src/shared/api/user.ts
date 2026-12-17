import type { AppearanceOptions } from "../config/appearanceOptions";
import { api } from "./axiosInstance";

export async function getCurrentUser() {
    const token = localStorage.getItem("token");
    const response = await api.get("/users/me", {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return response.data;
}
/** Make the public page visible to everyone (true) or hide it (false). */
export async function updateVisibility(isPublic: boolean) {
    const token = localStorage.getItem("token");
    const response = await api.patch("/users/me", { isPublic }, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return response.data;
}


export type SavedAppearance = {
    /** Layout on phones. */
    template: "default" | "special" | "bento" | "editorial" | "soft" | "gradient" | "glass" | "dusk" | "backdrop" | "sunlit" | "boutique" | "marble";
    /** Layout on computers. Missing (saved before desktop templates existed) means "classic". */
    desktopTemplate?: "classic" | "split" | "bento" | "editorial" | "soft" | "gradient" | "glass" | "dusk" | "backdrop" | "sunlit" | "boutique" | "marble";
    /** Banner image for Split Showcase. Missing means the default Orbfolio banner. */
    banner?: string;
    colors: { background: string; accent: string; username: string; text: string };
    /** Font, shapes, what to show and per-template extras from Customize. */
    options?: AppearanceOptions;
};

/** Save the public page template and colors. Returns the updated user. */
export async function updateAppearance(appearance: SavedAppearance) {
    const token = localStorage.getItem("token");
    const response = await api.patch("/users/me", { appearance }, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return response.data;
}

/** Uploads a banner image (JPG, PNG, WebP or GIF, max 5 MB) and returns its URL. Saving the appearance attaches it. */
export async function uploadBanner(file: File): Promise<string> {
    const token = localStorage.getItem("token");
    const form = new FormData();
    form.append("banner", file);
    const response = await api.post<{ url: string }>("/users/me/banner", form, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return response.data.url;
}

export type ProfileFields = {
    displayName?: string;
    username?: string;
    bio?: string;
    country?: string;
    state?: string;
    /** UTC midnight of the birthday, so the stored day doesn't shift with time zones. */
    dateOfBirth?: string;
};

/** Save profile text fields. Only the fields given are changed. */
export async function updateProfile(fields: ProfileFields) {
    const token = localStorage.getItem("token");
    const response = await api.patch("/users/me", fields, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
}

/** Replace the profile photo. The server accepts JPEG, PNG, WebP or GIF up to 5 MB. */
export async function uploadAvatar(file: File) {
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("avatar", file);
    const response = await api.patch("/users/me", formData, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
}

/** Change the sign-in password. The server checks the current one first. */
export async function changePassword(currentPassword: string, newPassword: string) {
    const token = localStorage.getItem("token");
    await api.patch("/users/me/password", { currentPassword, newPassword }, {
        headers: { Authorization: `Bearer ${token}` },
    });
}

/** Permanently delete the account, its links and its page stats. */
export async function deleteAccount(password: string) {
    const token = localStorage.getItem("token");
    await api.delete("/users/me", {
        data: { password },
        headers: { Authorization: `Bearer ${token}` },
    });
}
