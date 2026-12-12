// Public URL prefix for a user's orbit (e.g. orbfolio.app/amansen). Change this once the real domain is set.
export const PUBLIC_DOMAIN = "orbfolio.app";

export function publicProfileUrl(username: string) {
  return `${PUBLIC_DOMAIN}/${username}`;
}
