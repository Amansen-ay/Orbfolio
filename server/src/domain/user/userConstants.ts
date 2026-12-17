export const MAX_DISPLAY_NAME_LENGTH = 50;
export const MAX_BIO_LENGTH = 160;
export const MIN_USERNAME_LENGTH = 3;
export const MAX_USERNAME_LENGTH = 30;

/** App paths that can never be a username (the public page lives at /:username). Keep in sync with the client. */
export const RESERVED_USERNAMES = new Set([
    "login", "register", "logout", "onboarding", "preview", "dashboard", "mylinks", "appearance", "templates",
    "domains", "qr", "profile", "analytics", "settings", "admin", "api", "help", "about", "terms", "privacy",
    "users", "links", "content", "blocks", "health",
]);