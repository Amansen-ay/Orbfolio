import { Globe, MapPin } from "lucide-react";
import type { IconType } from "react-icons";
import {
  FaFacebookF,
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import logo from "@/shared/assets/logo.png";

export type TemplateVariant = "default" | "special";
export type PhoneSize = "sm" | "lg";

export type AppearanceColors = {
  background: string;
  accent: string;
  username: string;
  text: string;
};

/** Real profile data to show. Anything missing falls back to a placeholder. */
export type PreviewProfile = {
  name?: string;
  username?: string;
  bio?: string;
  avatar?: string;
  location?: string;
  links?: { title: string; url: string }[];
};

type TemplatePreviewPhoneProps = {
  template: TemplateVariant;
  colors: AppearanceColors;
  size?: PhoneSize;
  profile?: PreviewProfile;
};

const FRAME_SIZE: Record<PhoneSize, { width: number; border: number; radius: number }> = {
  sm: { width: 168, border: 4, radius: 28 },
  lg: { width: 240, border: 5, radius: 38 },
};

/** How many link rows each template has room for. */
const LINK_SLOTS: Record<TemplateVariant, Record<PhoneSize, number>> = {
  default: { sm: 2, lg: 5 },
  special: { sm: 3, lg: 5 },
};

const PLACEHOLDER = {
  name: "Aman Sen",
  username: "amansen",
  bio: "Passionate full stack developer",
  location: "Uttar Pradesh, India",
};

const PLACEHOLDER_LINKS: { label: string; icon: IconType }[] = [
  { label: "GitHub", icon: FaGithub },
  { label: "LinkedIn", icon: FaLinkedinIn },
  { label: "Twitter", icon: FaTwitter },
  { label: "Instagram", icon: FaInstagram },
  { label: "YouTube", icon: FaYoutube },
  { label: "Contact Me", icon: MdEmail },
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

type ResolvedLink = { label: string; icon: IconType };

type ResolvedProfile = {
  name: string;
  username: string;
  bio: string;
  avatar?: string;
  location: string;
  links: ResolvedLink[];
};

/** The user's own links first, then placeholder links (skipping ones they already have) to fill the slots. */
function resolveProfile(profile: PreviewProfile | undefined, slots: number): ResolvedProfile {
  const own: ResolvedLink[] = (profile?.links ?? []).map((link) => ({
    label: link.title,
    icon: iconForUrl(link.url),
  }));
  const taken = new Set(own.map((link) => link.label.trim().toLowerCase()));
  const fillers = PLACEHOLDER_LINKS.filter((link) => !taken.has(link.label.toLowerCase()));

  return {
    name: profile?.name?.trim() || PLACEHOLDER.name,
    username: profile?.username?.trim() || PLACEHOLDER.username,
    bio: profile?.bio?.trim() || PLACEHOLDER.bio,
    avatar: profile?.avatar || undefined,
    location: profile?.location?.trim() || PLACEHOLDER.location,
    links: [...own, ...fillers].slice(0, slots),
  };
}

function withAlpha(hex: string, alpha: string): string {
  const isShorthand = /^#([0-9A-Fa-f]{3})$/.test(hex);
  const normalized = isShorthand
    ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
    : hex;
  return `${normalized}${alpha}`;
}

export function TemplatePreviewPhone({ template, colors, size = "lg", profile }: TemplatePreviewPhoneProps) {
  const { width, border, radius } = FRAME_SIZE[size];
  const isSmall = size === "sm";
  const data = resolveProfile(profile, LINK_SLOTS[template][size]);

  return (
    <div
      className="relative aspect-[9/19] overflow-hidden shadow-lg"
      style={{
        width,
        borderWidth: border,
        borderStyle: "solid",
        borderColor: "#18181b",
        borderRadius: radius,
        backgroundColor: colors.background,
      }}
    >
      {template === "default" ? (
        <DefaultTemplateBody colors={colors} isSmall={isSmall} data={data} />
      ) : (
        <SpecialTemplateBody colors={colors} isSmall={isSmall} data={data} />
      )}
    </div>
  );
}

/** The user's photo, or the Orbfolio logo when they have none. */
function Avatar({ src, className, borderColor }: { src?: string; className: string; borderColor: string }) {
  return (
    <div
      className={`mx-auto overflow-hidden rounded-full border-2 bg-white ${className}`}
      style={{ borderColor }}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <img src={logo} alt="" className="h-full w-full object-contain p-[18%]" />
      )}
    </div>
  );
}

type BodyProps = { colors: AppearanceColors; isSmall: boolean; data: ResolvedProfile };

function DefaultTemplateBody({ colors, isSmall, data }: BodyProps) {
  return (
    <div className={`flex h-full flex-col ${isSmall ? "px-3 py-3" : "px-5 pb-3 pt-4"}`}>
      <div className={`flex justify-center ${isSmall ? "mb-3" : "mb-2"}`}>
        <div
          className="h-4 w-4 rounded-full border-[3px]"
          style={{ borderColor: colors.accent }}
        />
      </div>

      <Avatar src={data.avatar} borderColor={colors.accent} className={isSmall ? "h-10 w-10" : "h-14 w-14"} />

      <h2
        className={`mt-3 truncate text-center font-bold text-zinc-900 ${isSmall ? "text-sm" : "text-xl"}`}
      >
        {data.name}
      </h2>

      <p
        className={`mt-1 truncate text-center font-medium ${isSmall ? "text-[10px]" : "text-sm"}`}
        style={{ color: colors.username }}
      >
        @{data.username}
      </p>

      {!isSmall && (
        <p
          className="mx-auto mt-3 line-clamp-2 max-w-[190px] text-center text-xs leading-5"
          style={{ color: colors.text }}
        >
          {data.bio}
        </p>
      )}

      <div
        className={`flex items-center justify-center gap-1 ${isSmall ? "mt-2 text-[9px]" : "mt-3 text-xs"}`}
        style={{ color: colors.text }}
      >
        <MapPin size={isSmall ? 10 : 13} className="shrink-0" style={{ color: colors.accent }} />
        <span className="truncate">{data.location}</span>
      </div>

      <div className={`flex min-h-0 flex-col overflow-hidden ${isSmall ? "mt-3 gap-2" : "mt-3 gap-1.5"}`}>
        {data.links.map(({ icon: Icon, label }, index) =>
          index === 0 ? (
            <div
              key={`${label}-${index}`}
              className={`relative flex shrink-0 items-center justify-center rounded-xl font-semibold text-white ${isSmall ? "h-7 px-6 text-[10px]" : "h-8 px-9 text-sm"}`}
              style={{ backgroundColor: colors.accent }}
            >
              <Icon size={isSmall ? 11 : 15} className={`absolute top-1/2 -translate-y-1/2 ${isSmall ? "left-2.5" : "left-3.5"}`} />
              <span className="truncate">{label}</span>
            </div>
          ) : (
            <div
              key={`${label}-${index}`}
              className={`relative flex shrink-0 items-center justify-center rounded-xl border font-medium text-zinc-700 ${isSmall ? "h-7 px-6 text-[10px]" : "h-8 px-9 text-sm"}`}
              style={{ borderColor: withAlpha(colors.accent, "55") }}
            >
              <Icon size={isSmall ? 11 : 15} className={`absolute top-1/2 -translate-y-1/2 ${isSmall ? "left-2.5" : "left-3.5"}`} />
              <span className="truncate">{label}</span>
            </div>
          )
        )}
      </div>

      {!isSmall && (
        <p className="mt-auto shrink-0 pt-2 text-center text-[11px] text-zinc-400">
          Made with <span className="font-semibold" style={{ color: colors.accent }}>Orbfolio</span>
        </p>
      )}
    </div>
  );
}

function SpecialTemplateBody({ colors, isSmall, data }: BodyProps) {
  const socialIcons = [FaTwitter, FaGithub, FaLinkedinIn, FaInstagram];

  return (
    <div className={`flex h-full flex-col ${isSmall ? "px-2 py-3" : "px-5 pb-3 pt-4"}`}>
      <div className="flex justify-center">
        <div className={`rounded-full bg-zinc-900 ${isSmall ? "h-1.5 w-10" : "h-2 w-16"}`} />
      </div>

      <div className="mt-3">
        <Avatar
          src={data.avatar}
          borderColor={withAlpha(colors.accent, "66")}
          className={isSmall ? "h-8 w-8" : "h-12 w-12"}
        />
      </div>

      <h2
        className={`mt-2 truncate text-center font-bold ${isSmall ? "text-xs" : "text-lg"}`}
        style={{ color: colors.text }}
      >
        {data.name}
      </h2>

      {!isSmall && (
        <p className="mx-auto mt-1 line-clamp-2 max-w-[190px] text-center text-xs leading-5 text-zinc-500">
          {data.bio}
        </p>
      )}

      <div className={`flex items-center justify-center gap-3 ${isSmall ? "mt-2" : "mt-3"}`}>
        {socialIcons.map((Icon, i) => (
          <Icon key={i} size={isSmall ? 10 : 15} style={{ color: colors.username }} />
        ))}
      </div>

      <div className={`border-t border-zinc-100 ${isSmall ? "mt-2" : "mt-4"}`} />

      <div className={`flex min-h-0 flex-col overflow-hidden ${isSmall ? "mt-2 gap-1.5" : "mt-3 gap-1.5"}`}>
        {data.links.map(({ icon: Icon, label }, index) => (
          <div
            key={`${label}-${index}`}
            className={`flex shrink-0 items-center gap-2 rounded-lg border border-zinc-200 font-medium text-zinc-700 ${isSmall ? "h-6 px-2 text-[9px]" : "h-9 px-4 text-sm"}`}
          >
            <Icon size={isSmall ? 10 : 15} className="shrink-0" style={{ color: colors.accent }} />
            <span className="truncate">{label}</span>
          </div>
        ))}
      </div>

      {!isSmall && (
        <p className="mt-auto shrink-0 pt-2 text-center text-[11px] text-zinc-400">
          Made with <span className="font-semibold" style={{ color: colors.accent }}>Orbfolio</span>
        </p>
      )}
    </div>
  );
}
