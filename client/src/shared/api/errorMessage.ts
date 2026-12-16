import { isAxiosError } from "axios";

/** A message to show the user for a failed request: the server's own message when it sent one. */
export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
    if (isAxiosError(error)) {
        if (!error.response) return "Can't reach the server. Check your connection and try again.";
        const message = (error.response.data as { message?: unknown } | undefined)?.message;
        if (typeof message === "string" && message) return message;
    }
    return fallback;
}
