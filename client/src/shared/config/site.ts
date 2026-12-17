// Public profile links are served by this same app at /:username, so they use whatever host the app
// is running on: localhost:5173 in development, your real domain once deployed. No setting to change.
export const PUBLIC_DOMAIN = window.location.host;

/** Full, working link to a user's public page, e.g. "https://orbfolio.app/ananya". Use for copying/opening. */
export function publicProfileUrl(username: string) {
  return `${window.location.origin}/${encodeURIComponent(username)}`;
}

/** The same link without the protocol, for display: "orbfolio.app/ananya". */
export function displayProfileUrl(username: string) {
  return `${PUBLIC_DOMAIN}/${username}`;
}

/**
 * Top-level paths that belong to the app, so they can never be treated as (or taken as) a username.
 * Includes pages that don't exist yet but are linked from the sidebar.
 */
export const RESERVED_USERNAMES = new Set([
  "login", "register", "logout", "onboarding", "preview", "dashboard", "mylinks", "appearance", "templates", "domains", "qr", "content", "blocks",
  "profile", "analytics", "settings", "admin", "api", "help", "about", "terms", "privacy",
]);

export function isReservedUsername(username: string) {
  return RESERVED_USERNAMES.has(username.trim().toLowerCase());
}
