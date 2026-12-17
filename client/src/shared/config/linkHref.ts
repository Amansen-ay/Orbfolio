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
