export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

/** An error message for a new password, or null when it's acceptable. */
export function passwordProblem(password: unknown): string | null {
    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
        return `Use at least ${MIN_PASSWORD_LENGTH} characters for your new password.`;
    }
    if (password.length > MAX_PASSWORD_LENGTH) {
        return `Use at most ${MAX_PASSWORD_LENGTH} characters for your new password.`;
    }
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
        return "Use a mix of letters and numbers in your new password.";
    }
    return null;
}
