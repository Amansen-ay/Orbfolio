/** Only open web and email links; anything else (e.g. "javascript:") is not rendered as a link. */
export function safeHref(url: string) {
  return /^(https?:|mailto:)/i.test(url) ? url : undefined;
}

/** "github.com/ananya" from "https://www.github.com/ananya/", or the address of a mailto: link. */
export function displayHost(url: string) {
  if (url.startsWith("mailto:")) return url.slice("mailto:".length);
  try {
    const { hostname, pathname } = new URL(url);
    const path = pathname === "/" ? "" : pathname.replace(/\/$/, "");
    return `${hostname.replace(/^www\./, "")}${path}`;
  } catch {
    return url;
  }
}

const SOCIAL_HOSTS = [
  "github.com",
  "x.com",
  "twitter.com",
  "linkedin.com",
  "instagram.com",
  "youtube.com",
  "youtu.be",
  "tiktok.com",
  "facebook.com",
];

/** True for links to social profiles, which some templates also show as a row of icons. */
export function isSocialLink(url: string) {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    return SOCIAL_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

/** Splits a name so its last word can be styled differently: ["Ananya", "Bhargav"]. */
export function splitName(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  if (words.length < 2) return ["", name.trim()];
  return [words.slice(0, -1).join(" "), words[words.length - 1]];
}
