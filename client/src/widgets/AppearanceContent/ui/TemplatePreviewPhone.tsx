import { ArrowUpRight, ChevronRight, MapPin } from "lucide-react";
import { resolveProfile, withAlpha, type ResolvedProfile } from "../model/previewProfile";
import { PreviewAvatar } from "./PreviewAvatar";
import { CenteredPreviewBody, type CenteredVariant } from "./CenteredPreviewBody";
import { PhotoPreviewBody } from "./PhotoPreviewBody";
import type { PhotoVariant } from "@/shared/config/photoTemplates";
import { optionStyleVars, type AppearanceOptions } from "@/shared/config/appearanceOptions";
import { profileThemeStyle, themeFromAppearance } from "@/shared/config/profileTheme";

export type TemplateVariant = "default" | "special" | "bento" | "editorial" | "soft" | "gradient" | "glass" | "dusk" | "backdrop" | "sunlit" | "boutique" | "marble";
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
  /** Customize settings: font, shapes, what to show and template extras. */
  options?: AppearanceOptions;
};

const FRAME_SIZE: Record<PhoneSize, { width: number; border: number; radius: number }> = {
  sm: { width: 168, border: 4, radius: 28 },
  lg: { width: 240, border: 5, radius: 38 },
};

/** How many link rows each template has room for. */
const LINK_SLOTS: Record<TemplateVariant, Record<PhoneSize, number>> = {
  default: { sm: 2, lg: 5 },
  special: { sm: 3, lg: 5 },
  bento: { sm: 3, lg: 5 },
  editorial: { sm: 3, lg: 5 },
  soft: { sm: 3, lg: 4 },
  gradient: { sm: 3, lg: 4 },
  // These also show social links as icons, so they take more and split them up.
  glass: { sm: 8, lg: 8 },
  dusk: { sm: 8, lg: 8 },
  backdrop: { sm: 8, lg: 8 },
  sunlit: { sm: 8, lg: 8 },
  boutique: { sm: 8, lg: 8 },
  marble: { sm: 8, lg: 8 },
};

function centered(variant: CenteredVariant) {
  return function CenteredBody({ colors, isSmall, data, options }: BodyProps) {
    return <CenteredPreviewBody variant={variant} colors={colors} data={data} options={options} size={isSmall ? "sm" : "lg"} />;
  };
}

function photo(variant: PhotoVariant) {
  return function PhotoBody({ colors, isSmall, data, options }: BodyProps) {
    return <PhotoPreviewBody variant={variant} colors={colors} data={data} options={options} size={isSmall ? "sm" : "lg"} />;
  };
}

const BODIES: Record<TemplateVariant, (props: BodyProps) => React.JSX.Element> = {
  default: DefaultTemplateBody,
  special: SpecialTemplateBody,
  bento: BentoTemplateBody,
  editorial: EditorialTemplateBody,
  soft: centered("soft"),
  gradient: centered("gradient"),
  glass: centered("glass"),
  dusk: centered("dusk"),
  backdrop: photo("backdrop"),
  sunlit: photo("sunlit"),
  boutique: photo("boutique"),
  marble: photo("marble"),
};

export function TemplatePreviewPhone({ template, colors, size = "lg", profile, options = {} }: TemplatePreviewPhoneProps) {
  const { width, border, radius } = FRAME_SIZE[size];
  const isSmall = size === "sm";
  const data = resolveProfile(profile, LINK_SLOTS[template][size], options);
  const Body = BODIES[template];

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
        ...profileThemeStyle(themeFromAppearance(colors)),
        ...optionStyleVars(options),
      }}
    >
      <Body colors={colors} isSmall={isSmall} data={data} options={options} />
    </div>
  );
}

type BodyProps = { colors: AppearanceColors; isSmall: boolean; data: ResolvedProfile; options: AppearanceOptions };

function DefaultTemplateBody({ colors, isSmall, data }: BodyProps) {
  return (
    <div className={`flex h-full flex-col ${isSmall ? "px-3 py-3" : "px-5 pb-3 pt-4"}`}>
      <div className={`flex justify-center ${isSmall ? "mb-3" : "mb-2"}`}>
        <div
          className="h-4 w-4 rounded-full border-[3px]"
          style={{ borderColor: colors.accent }}
        />
      </div>

      <PreviewAvatar src={data.avatar} borderColor={colors.accent} className={`mx-auto ${isSmall ? "h-10 w-10" : "h-14 w-14"}`} />

      <h2
        className={`mt-3 truncate text-center font-bold text-(--pp-heading) ${isSmall ? "text-sm" : "text-xl"}`}
      >
        {data.name}
      </h2>

      <p
        className={`mt-1 truncate text-center font-medium ${isSmall ? "text-[10px]" : "text-sm"}`}
        style={{ color: colors.username }}
      >
        @{data.username}
      </p>

      {!isSmall && data.bio && (
        <p
          className="mx-auto mt-3 line-clamp-2 max-w-[190px] text-center text-xs leading-5"
          style={{ color: colors.text }}
        >
          {data.bio}
        </p>
      )}

      {data.location && (
      <div
        className={`flex items-center justify-center gap-1 ${isSmall ? "mt-2 text-[9px]" : "mt-3 text-xs"}`}
        style={{ color: colors.text }}
      >
        <MapPin size={isSmall ? 10 : 13} className="shrink-0" style={{ color: colors.accent }} />
        <span className="truncate">{data.location}</span>
      </div>
      )}

      <div className={`flex min-h-0 flex-col overflow-hidden ${isSmall ? "mt-3 gap-2" : "mt-3 gap-1.5"}`}>
        {data.links.map(({ icon: Icon, label }, index) =>
          index === 0 ? (
            <div
              key={`${label}-${index}`}
              className={`relative flex shrink-0 items-center justify-center rounded-[var(--pp-btn-radius,0.75rem)] font-semibold text-white ${isSmall ? "h-7 px-6 text-[10px]" : "h-8 px-9 text-sm"}`}
              style={{ backgroundColor: colors.accent }}
            >
              <Icon size={isSmall ? 11 : 15} className={`absolute top-1/2 -translate-y-1/2 ${isSmall ? "left-2.5" : "left-3.5"}`} />
              <span className="truncate">{label}</span>
            </div>
          ) : (
            <div
              key={`${label}-${index}`}
              className={`relative flex shrink-0 items-center justify-center rounded-[var(--pp-btn-radius,0.75rem)] border font-medium text-(--pp-heading) ${isSmall ? "h-7 px-6 text-[10px]" : "h-8 px-9 text-sm"}`}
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

/**
 * Mirrors the public "Orbfolio Special" layout: a bold accent header with the profile,
 * social icons overlapping its bottom edge, then a clean list of links.
 */
function SpecialTemplateBody({ colors, isSmall, data, options }: BodyProps) {
  const socialLinks = options.showSocials === false ? [] : data.links.filter((link) => link.social).slice(0, 4);
  const darkAccent = `color-mix(in srgb, ${colors.accent} 55%, black)`;
  const headerStyle = options.headerStyle ?? "gradient";
  const header =
    headerStyle === "solid"
      ? { background: colors.accent, color: "#ffffff" }
      : headerStyle === "tint"
        ? { background: withAlpha(colors.accent, "1f"), color: "var(--pp-heading)" }
        : { background: `linear-gradient(140deg, ${colors.accent}, ${darkAccent})`, color: "#ffffff" };

  return (
    <div className={`flex h-full flex-col ${isSmall ? "px-2 py-2.5" : "px-3.5 pb-3 pt-4"}`}>
      {/* Header card */}
      <div
        className={`relative overflow-hidden text-center ${isSmall ? "rounded-xl px-2 pb-4 pt-3" : "rounded-2xl px-4 pb-6 pt-5"}`}
        style={header}
      >
        <div
          aria-hidden
          className={`absolute rounded-full border border-white/15 ${isSmall ? "-right-6 -top-6 h-16 w-16" : "-right-10 -top-10 h-28 w-28"}`}
        />
        <div className="relative flex flex-col items-center">
          <div className="rounded-[var(--pp-avatar-radius,9999px)] bg-white/25 p-[2px]">
            <PreviewAvatar src={data.avatar} borderColor="#ffffff" className={isSmall ? "h-8 w-8" : "h-12 w-12"} />
          </div>
          <h2 className={`mt-2 max-w-full truncate font-bold ${isSmall ? "text-[11px]" : "text-base"}`}>{data.name}</h2>
          <p className={`font-medium opacity-85 ${isSmall ? "text-[8px]" : "text-[11px]"}`}>@{data.username}</p>
          {!isSmall && (
            <>
              {data.location && (
              <p className="mt-1 flex items-center gap-1 text-[10px] opacity-80">
                <MapPin size={10} className="shrink-0" />
                <span className="truncate">{data.location}</span>
              </p>
              )}
              {data.bio && <p className="mt-2 line-clamp-2 text-[11px] leading-4 opacity-90">{data.bio}</p>}
            </>
          )}
        </div>
      </div>

      {/* Social icons, overlapping the header */}
      {socialLinks.length > 0 && (
        <div className={`relative flex justify-center ${isSmall ? "-mt-2.5 gap-1" : "-mt-4 gap-1.5"}`}>
          {socialLinks.map(({ icon: Icon, label }, index) => (
            <span
              key={`${label}-${index}`}
              className={`flex items-center justify-center rounded-full border border-(--pp-border) bg-(--pp-surface) shadow-sm ${isSmall ? "h-5 w-5" : "h-8 w-8"}`}
              style={{ color: colors.username }}
            >
              <Icon size={isSmall ? 9 : 13} />
            </span>
          ))}
        </div>
      )}

      {/* Links */}
      {!isSmall && (
        <div className="mt-3 flex items-center gap-2">
          <span className="text-[8px] font-bold uppercase tracking-[0.18em]" style={{ color: colors.text }}>
            Links <span style={{ color: colors.accent }}>· {data.links.length}</span>
          </span>
          <span className="h-px flex-1 bg-zinc-200" />
        </div>
      )}

      <div className={`flex min-h-0 flex-col overflow-hidden ${isSmall ? "mt-2 gap-1" : "mt-2 gap-1.5"}`}>
        {data.links.map(({ icon: Icon, label, host }, index) => (
          <div
            key={`${label}-${index}`}
            className={`flex shrink-0 items-center rounded-[var(--pp-btn-radius,0.5rem)] border border-(--pp-border) bg-(--pp-surface) ${isSmall ? "h-6 gap-1.5 px-1.5" : "h-[38px] gap-2 px-2"}`}
          >
            <span
              className={`flex shrink-0 items-center justify-center rounded-md ${isSmall ? "h-4 w-4" : "h-6 w-6"}`}
              style={{ backgroundColor: withAlpha(colors.accent, "1a"), color: colors.accent }}
            >
              <Icon size={isSmall ? 8 : 12} />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className={`block truncate font-semibold text-(--pp-heading) ${isSmall ? "text-[8px]" : "text-xs"}`}>{label}</span>
              {!isSmall && <span className="block truncate text-[9px]" style={{ color: colors.text }}>{host}</span>}
            </span>
            <ChevronRight size={isSmall ? 8 : 13} className="shrink-0 text-zinc-400" />
          </div>
        ))}
      </div>

      <MadeWith colors={colors} isSmall={isSmall} />
    </div>
  );
}

function MadeWith({ colors, isSmall }: { colors: AppearanceColors; isSmall: boolean }) {
  if (isSmall) return null;
  return (
    <p className="mt-auto shrink-0 pt-2 text-center text-[11px] text-zinc-400">
      Made with <span className="font-semibold" style={{ color: colors.accent }}>Orbfolio</span>
    </p>
  );
}

/** Profile card on top, then links as tiles: the first one big and filled with the accent. */
function BentoTemplateBody({ colors, isSmall, data, options }: BodyProps) {
  const featured = options.featuredLink === false ? undefined : data.links[0];
  const rest = featured ? data.links.slice(1) : data.links;

  return (
    <div className={`flex h-full flex-col ${isSmall ? "px-2.5 py-3" : "px-4 pb-3 pt-6"}`}>
      <div
        className={`flex items-center rounded-2xl ${isSmall ? "gap-2 p-2" : "gap-3 p-3"}`}
        style={{ backgroundColor: withAlpha(colors.accent, "1a") }}
      >
        <PreviewAvatar
          src={data.avatar}
          borderColor={colors.accent}
          className={`${isSmall ? "h-8 w-8" : "h-12 w-12"}`}
        />
        <div className="min-w-0 text-left">
          <p className={`truncate font-bold text-(--pp-heading) ${isSmall ? "text-[11px]" : "text-base"}`}>{data.name}</p>
          <p className={`truncate font-medium ${isSmall ? "text-[8px]" : "text-xs"}`} style={{ color: colors.username }}>
            @{data.username}
          </p>
          {!isSmall && data.location && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-[10px]" style={{ color: colors.text }}>
              <MapPin size={10} className="shrink-0" style={{ color: colors.accent }} />
              {data.location}
            </p>
          )}
        </div>
      </div>

      {!isSmall && data.bio && (
        <p className="mt-3 line-clamp-2 px-1 text-xs leading-5" style={{ color: colors.text }}>
          {data.bio}
        </p>
      )}

      <div className={`grid grid-cols-2 ${isSmall ? "mt-2 gap-1.5" : "mt-3 gap-2"}`}>
        {featured && (
          <div
            className={`col-span-2 flex items-center gap-2 rounded-[var(--pp-card-radius,0.75rem)] font-semibold text-white ${isSmall ? "h-9 px-2.5 text-[10px]" : "h-14 px-3.5 text-sm"}`}
            style={{ backgroundColor: colors.accent }}
          >
            <span className={`flex shrink-0 items-center justify-center rounded-lg bg-white/20 ${isSmall ? "h-5 w-5" : "h-8 w-8"}`}>
              <featured.icon size={isSmall ? 10 : 15} />
            </span>
            <span className="min-w-0 flex-1 truncate">{featured.label}</span>
            <ArrowUpRight size={isSmall ? 10 : 15} className="shrink-0" />
          </div>
        )}
        {rest.map(({ icon: Icon, label }, index) => (
          <div
            key={`${label}-${index}`}
            className={`flex flex-col justify-between rounded-[var(--pp-card-radius,0.75rem)] border border-(--pp-border) bg-(--pp-surface) ${isSmall ? "h-10 p-1.5" : "h-[72px] p-2.5"}`}
          >
            <span
              className={`flex items-center justify-center rounded-md ${isSmall ? "h-4 w-4" : "h-7 w-7"}`}
              style={{ backgroundColor: withAlpha(colors.accent, "1f"), color: colors.accent }}
            >
              <Icon size={isSmall ? 8 : 13} />
            </span>
            <span className={`truncate font-semibold text-(--pp-heading) ${isSmall ? "text-[8px]" : "text-xs"}`}>{label}</span>
          </div>
        ))}
      </div>

      <MadeWith colors={colors} isSmall={isSmall} />
    </div>
  );
}

/** Splits a name so its last word can be styled differently. */
function splitName(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  if (words.length < 2) return ["", name];
  return [words.slice(0, -1).join(" "), words[words.length - 1]];
}

/** Magazine style: an oversized name, then a numbered list of links separated by thin rules. */
function EditorialTemplateBody({ colors, isSmall, data, options }: BodyProps) {
  const [first, last] = splitName(data.name);
  const numbered = options.numbering !== false;

  return (
    <div className={`flex h-full flex-col text-left ${isSmall ? "px-3 py-3" : "px-5 pb-3 pt-6"}`}>
      {/* Masthead */}
      <div className={`flex items-center justify-between border-b-2 border-(--pp-heading) ${isSmall ? "pb-1.5" : "pb-2.5"}`}>
        <p className={`font-bold uppercase tracking-[0.2em] ${isSmall ? "text-[6px]" : "text-[8px]"}`} style={{ color: colors.username }}>
          @{data.username}
        </p>
        <PreviewAvatar src={data.avatar} borderColor={colors.accent} className={isSmall ? "h-7 w-7" : "h-11 w-11"} />
      </div>

      {/* Name */}
      <h2 className={`font-black leading-none tracking-tight text-(--pp-heading) ${isSmall ? "mt-2.5 text-base" : "mt-4 text-[28px]"}`}>
        {first && <span className="block truncate pb-[0.1em]">{first}</span>}
        <span className="block truncate pb-[0.1em]" style={{ color: colors.accent }}>{last}</span>
      </h2>

      {!isSmall && (data.bio || data.location) && (
        <div className="mt-2 space-y-1">
          {data.bio && <p className="line-clamp-2 text-[11px] leading-[1.45]" style={{ color: colors.text }}>{data.bio}</p>}
          {data.location && (
            <p className="flex items-center gap-1 text-[10px]" style={{ color: colors.text }}>
              <MapPin size={10} style={{ color: colors.accent }} />
              {data.location}
            </p>
          )}
        </div>
      )}

      {/* Links */}
      <div className={isSmall ? "mt-2.5" : "mt-5"}>
        <p
          className={`flex items-center justify-between border-b border-(--pp-heading) font-bold uppercase tracking-[0.2em] text-(--pp-heading) ${
            isSmall ? "pb-1 text-[5px]" : "pb-1.5 text-[7px]"
          }`}
        >
          Selected links
          <span style={{ color: colors.accent }}>{String(data.links.length).padStart(2, "0")}</span>
        </p>
        {data.links.map(({ label, host }, index) => (
          <div
            key={`${label}-${index}`}
            className={`flex items-center border-b border-(--pp-border) ${isSmall ? "gap-1.5 py-1" : "gap-2.5 py-[7px]"}`}
          >
            {numbered && (
              <span
                className={`shrink-0 font-mono font-bold ${isSmall ? "w-2.5 text-[6px]" : "w-4 text-[9px]"}`}
                style={{ color: colors.accent }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
            )}
            <span className="min-w-0 flex-1 leading-tight">
              <span className={`block truncate font-bold text-(--pp-heading) ${isSmall ? "text-[8px]" : "text-[13px]"}`}>{label}</span>
              {!isSmall && <span className="block truncate text-[8px]" style={{ color: colors.text }}>{host}</span>}
            </span>
            <ArrowUpRight size={isSmall ? 8 : 13} className="shrink-0 text-zinc-400" />
          </div>
        ))}
      </div>

      <MadeWith colors={colors} isSmall={isSmall} />
    </div>
  );
}
