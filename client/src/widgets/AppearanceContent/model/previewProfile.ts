import { Globe } from "lucide-react";
import type { IconType } from "react-icons";
import {
  FaFacebookF,
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaTwitter,
  FaYoutube,
  FaPenNib,
  FaRocket,
  FaCalendarAlt,
  FaNewspaper,
} from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import type { PreviewProfile } from "../ui/TemplatePreviewPhone";
import type { AppearanceOptions } from "@/shared/config/appearanceOptions";

const PLACEHOLDER = {
  name: "Aman Sen",
  username: "amansen",
  bio: "Passionate full stack developer",
  location: "Uttar Pradesh, India",
};

const PLACEHOLDER_LINKS: ResolvedLink[] = [
  { label: "GitHub", icon: FaGithub, host: "github.com/amansen", social: true },
  { label: "LinkedIn", icon: FaLinkedinIn, host: "linkedin.com/in/amansen", social: true },
  { label: "Twitter", icon: FaTwitter, host: "x.com/amansen", social: true },
  { label: "Instagram", icon: FaInstagram, host: "instagram.com/amansen", social: true },
  { label: "YouTube", icon: FaYoutube, host: "youtube.com/@amansen", social: true },
  { label: "Contact Me", icon: MdEmail, host: "hello@amansen.dev", social: false },
  // More non-social samples, so templates that turn socials into an icon row still get a full set of buttons.
  { label: "Latest Project", icon: FaRocket, host: "amansen.dev/projects", social: false },
  { label: "My Blog", icon: FaPenNib, host: "amansen.dev/blog", social: false },
  { label: "Book a Call", icon: FaCalendarAlt, host: "cal.com/amansen", social: false },
  { label: "Newsletter", icon: FaNewspaper, host: "amansen.substack.com", social: false },
];

const ICONS_BY_HOSTNAME: { match: string; icon: IconType }[] = [
  { match: "github.com", icon: FaGithub },
  { match: "youtube.com", icon: FaYoutube },
  { match: "youtu.be", icon: FaYoutube },
  { match: "instagram.com", icon: FaInstagram },
  { match: "twitter.com", icon: FaTwitter },
  { match: "x.com", icon: FaTwitter },
  { match: "linkedin.com", icon: FaLinkedinIn },
  { match: "tiktok.com", icon: FaTiktok },
  { match: "facebook.com", icon: FaFacebookF },
];

function socialMatch(url: string) {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    return ICONS_BY_HOSTNAME.find((entry) => hostname === entry.match || hostname.endsWith(`.${entry.match}`));
  } catch {
    return undefined;
  }
}

function iconForUrl(url: string): IconType {
  if (url.startsWith("mailto:")) return MdEmail;
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    const match = ICONS_BY_HOSTNAME.find(
      (entry) => hostname === entry.match || hostname.endsWith(`.${entry.match}`)
    );
    return match?.icon ?? (Globe as IconType);
  } catch {
    return Globe as IconType;
  }
}

function hostOf(url: string): string {
  if (url.startsWith("mailto:")) return url.slice("mailto:".length);
  try {
    const { hostname, pathname } = new URL(url);
    return `${hostname.replace(/^www\./, "")}${pathname === "/" ? "" : pathname}`;
  } catch {
    return url;
  }
}

/** `social`: a link to a social profile (GitHub, X, ...), which some templates also show as an icon row. */
export type ResolvedLink = { label: string; icon: IconType; host: string; social: boolean };

export type ResolvedProfile = {
  name: string;
  username: string;
  bio: string;
  avatar?: string;
  location: string;
  links: ResolvedLink[];
};

/** Which links a preview shows: own = only the user's, sample = only placeholders, mixed = own then placeholders. */
export type LinkSource = "own" | "sample" | "mixed";

/** The user's own links first, then placeholder links (skipping ones they already have) to fill the slots. */
export function resolveProfile(
  profile: PreviewProfile | undefined,
  slots: number,
  options?: AppearanceOptions,
  links: LinkSource = "mixed"
): ResolvedProfile {
  const own: ResolvedLink[] = (links === "sample" ? [] : profile?.links ?? []).map((link) => ({
    label: link.title,
    icon: iconForUrl(link.url),
    host: hostOf(link.url),
    social: Boolean(socialMatch(link.url)),
  }));
  const taken = new Set(own.map((link) => link.label.trim().toLowerCase()));
  const fillers = links === "own" ? [] : PLACEHOLDER_LINKS.filter((link) => !taken.has(link.label.toLowerCase()));

  return {
    name: profile?.name?.trim() || PLACEHOLDER.name,
    username: profile?.username?.trim() || PLACEHOLDER.username,
    // Hidden in Customize > Content: empty, so templates leave it out.
    bio: options?.showBio === false ? "" : profile?.bio?.trim() || PLACEHOLDER.bio,
    avatar: profile?.avatar || undefined,
    location: options?.showLocation === false ? "" : profile?.location?.trim() || PLACEHOLDER.location,
    // All of the user's links (pages scroll), then samples to fill a short list.
    links: [...own, ...fillers.slice(0, Math.max(0, slots - own.length))],
  };
}

/** Appends a two-digit hex alpha (e.g. "55") to a #rgb or #rrggbb color. */
export function withAlpha(hex: string, alpha: string): string {
  const isShorthand = /^#([0-9A-Fa-f]{3})$/.test(hex);
  const normalized = isShorthand
    ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
    : hex;
  return `${normalized}${alpha}`;
}
