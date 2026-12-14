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
