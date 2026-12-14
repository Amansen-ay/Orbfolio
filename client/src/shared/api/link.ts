import { api } from "./axiosInstance";

export async function getCurrentLinks() {
    const token = localStorage.getItem("token");
    const response = await api.get("/links", {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return response.data;
}

export async function addLink(input: { title: string; url: string }) {
    const token = localStorage.getItem("token");
    const response = await api.post("/links", input, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return response.data;
}

export async function updateLink(input: { id: string; title?: string; url?: string; isActive?: boolean }) {
    const token = localStorage.getItem("token");
    const { id, ...body } = input;
    const response = await api.patch(`/links/${id}`, body, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return response.data;
}

export async function deleteLink(id: string) {
    const token = localStorage.getItem("token");
    await api.delete(`/links/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
}

/** Saves a new order for the user's links. `order` starts at 1. */
export async function reorderLinks(links: { id: string; order: number }[]) {
    const token = localStorage.getItem("token");
    await api.patch("/links", { links }, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
}
