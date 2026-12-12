const ICONS_BY_HOSTNAME: { match: string; icon: string }[] = [
  { match: "github.com", icon: "GH" },
  { match: "youtube.com", icon: "▶" },
  { match: "youtu.be", icon: "▶" },
  { match: "instagram.com", icon: "📸" },
  { match: "twitter.com", icon: "𝕏" },
  { match: "x.com", icon: "𝕏" },
  { match: "linkedin.com", icon: "in" },
  { match: "tiktok.com", icon: "♪" },
  { match: "facebook.com", icon: "f" },
];

export function getLinkIcon(url: string): string {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    const match = ICONS_BY_HOSTNAME.find((entry) => hostname === entry.match || hostname.endsWith(`.${entry.match}`));
    return match?.icon ?? "🔗";
  } catch {
    return "🔗";
  }
}
