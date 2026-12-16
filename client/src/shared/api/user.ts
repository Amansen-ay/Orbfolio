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
