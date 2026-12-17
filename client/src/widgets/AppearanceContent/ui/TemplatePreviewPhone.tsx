import { socialStyle, splitSocials } from "@/shared/config/appearanceOptions";
import { ArrowUpRight, ChevronRight, MapPin } from "lucide-react";
import { resolveProfile, withAlpha, type LinkSource, type ResolvedProfile } from "../model/previewProfile";
import { PreviewAvatar } from "./PreviewAvatar";
import { CenteredPreviewBody, type CenteredVariant } from "./CenteredPreviewBody";
import { PhotoPreviewBody } from "./PhotoPreviewBody";
import { EmptyLinksNotice } from "./EmptyLinksNotice";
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
  /** Which links to show. "own" with none at all shows a "No links yet" note. */
  links?: LinkSource;
};

const FRAME_SIZE: Record<PhoneSize, { width: number; border: number; radius: number }> = {
  sm: { width: 168, border: 4, radius: 28 },
  lg: { width: 240, border: 6, radius: 40 },
};

/** Camera notch and side buttons, in px, for each size. */
const HARDWARE: Record<PhoneSize, { island: { width: number; height: number; top: number }; button: number }> = {
  sm: { island: { width: 42, height: 11, top: 4 }, button: 2 },
  lg: { island: { width: 60, height: 15, top: 6 }, button: 3 },
};

/** Thin metal edge around the black bezel, plus a soft, natural drop shadow. */
const FRAME_SHADOW =
  "0 0 0 1px #52525b, 0 0 0 2px #18181b, 0 28px 50px -20px rgba(15,23,42,0.45), 0 10px 20px -10px rgba(15,23,42,0.25)";

/** How many link rows each template has room for. */
const LINK_SLOTS: Record<TemplateVariant, Record<PhoneSize, number>> = {
  default: { sm: 2, lg: 5 },
  special: { sm: 3, lg: 5 },
  bento: { sm: 8, lg: 9 },
  editorial: { sm: 3, lg: 5 },
  soft: { sm: 3, lg: 4 },
  gradient: { sm: 3, lg: 4 },
  // These also show social links as icons, so they take more and split them up.
  glass: { sm: 10, lg: 10 },
  dusk: { sm: 10, lg: 10 },
  backdrop: { sm: 10, lg: 10 },
  sunlit: { sm: 10, lg: 10 },
  boutique: { sm: 10, lg: 10 },
  marble: { sm: 10, lg: 10 },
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

export function TemplatePreviewPhone({ template, colors, size = "lg", profile, options = {}, links = "mixed" }: TemplatePreviewPhoneProps) {
  const { width, border, radius } = FRAME_SIZE[size];
  const isSmall = size === "sm";
  const data = resolveProfile(profile, LINK_SLOTS[template][size], options, links);
  const Body = BODIES[template];

  const { island, button } = HARDWARE[size];
  const sideButton = (side: "left" | "right", top: string, height: string) => (
    <span
      aria-hidden
      className="absolute rounded-full bg-zinc-700"
      style={{ [side]: -(button + 1), top, height, width: button }}
    />
  );

  return (
    <div className="relative" style={{ width }}>
      {/* Side buttons: action and volume on the left, power on the right */}
      {sideButton("left", "15%", "4%")}
      {sideButton("left", "22%", "7%")}
      {sideButton("left", "31%", "7%")}
      {sideButton("right", "25%", "11%")}

      <div
        className="relative aspect-[9/19] overflow-hidden"
        style={{
          width,
          borderWidth: border,
          borderStyle: "solid",
          borderColor: "#0a0a0b",
          borderRadius: radius,
          boxShadow: FRAME_SHADOW,
          backgroundColor: colors.background,
          ...profileThemeStyle(themeFromAppearance(colors)),
          ...optionStyleVars(options),
        }}
      >
        {/* Scrolls like a real phone when the page is longer than the screen */}
        <div className="absolute inset-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Body colors={colors} isSmall={isSmall} data={data} options={options} />
        </div>
        {links === "own" && data.links.length === 0 && <EmptyLinksNotice accent={colors.accent} isSmall={isSmall} />}

        {/* Camera notch */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 rounded-full bg-black"
          style={{ width: island.width, height: island.height, top: island.top }}
        />
      </div>
    </div>
  );
}

type BodyProps = { colors: AppearanceColors; isSmall: boolean; data: ResolvedProfile; options: AppearanceOptions };

function DefaultTemplateBody({ colors, isSmall, data }: BodyProps) {
  return (
    // Top padding clears the camera notch.
    <div className={`flex min-h-full flex-col ${isSmall ? "px-3 pb-3 pt-6" : "px-5 pb-3 pt-10"}`}>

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
  const { icons: socialLinks } = splitSocials(data.links, (link) => Boolean(link.social), socialStyle(options, "both"), 99);
  const darkAccent = `color-mix(in srgb, ${colors.accent} 55%, black)`;
  const headerStyle = options.headerStyle ?? "gradient";
  const header =
    headerStyle === "solid"
      ? { background: colors.accent, color: "#ffffff" }
      : headerStyle === "tint"
        ? { background: withAlpha(colors.accent, "1f"), color: "var(--pp-heading)" }
        : { background: `linear-gradient(140deg, ${colors.accent}, ${darkAccent})`, color: "#ffffff" };

  return (
    <div className={`flex min-h-full flex-col ${isSmall ? "px-2 pb-2.5 pt-5" : "px-3.5 pb-3 pt-8"}`}>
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
        <div className={`relative flex flex-wrap justify-center px-2 ${isSmall ? "-mt-2.5 gap-1" : "-mt-4 gap-1.5"}`}>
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
  const { icons: socials, rows: others } = splitSocials(rest, (link) => Boolean(link.social), socialStyle(options), 99);
  // Small tiles, two per row: location, socials, then links. An odd last tile spans the row.
  const tiles: { key: string; node: React.JSX.Element }[] = [];
  const tileBase = `relative flex flex-col justify-between overflow-hidden rounded-[var(--pp-card-radius,1rem)] h-full ${isSmall ? "min-h-[46px] gap-1.5 p-1.5" : "min-h-[78px] gap-2 p-2.5"}`;
  const kicker = `font-bold uppercase tracking-[0.14em] ${isSmall ? "text-[5px]" : "text-[7px]"}`;

  if (data.location) {
    tiles.push({
      key: "location",
      node: (
        <div className={`${tileBase} border border-(--pp-border) bg-(--pp-surface)`}>
          <span
            className={`flex items-center justify-center rounded-full ${isSmall ? "h-4 w-4" : "h-6 w-6"}`}
            style={{ backgroundColor: withAlpha(colors.accent, "1f"), color: colors.accent }}
          >
            <MapPin size={isSmall ? 8 : 12} />
          </span>
          <span className="min-w-0 text-left">
            <span className={`block ${kicker}`} style={{ color: colors.text }}>Based in</span>
            <span className={`line-clamp-2 font-bold leading-tight text-(--pp-heading) ${isSmall ? "text-[7px]" : "text-[10px]"}`}>
              {data.location}
            </span>
          </span>
        </div>
      ),
    });
  }
  if (socials.length > 0) {
    tiles.push({
      key: "socials",
      node: (
        <div className={`${tileBase} bg-zinc-900 text-white`}>
          <span className={`${kicker} text-left text-white/55`}>Find me on</span>
          <span className={`flex flex-wrap ${isSmall ? "gap-1" : "gap-1.5"}`}>
            {socials.map(({ icon: Icon, label }, index) => (
              <span
                key={`${label}-${index}`}
                className={`flex shrink-0 items-center justify-center rounded-md bg-white/10 ${isSmall ? "h-4 w-4" : "h-7 w-7"}`}
              >
                <Icon size={isSmall ? 7 : 12} />
              </span>
            ))}
          </span>
        </div>
      ),
    });
  }
  others.forEach(({ icon: Icon, label, host }, index) => {
    tiles.push({
      key: `link-${label}-${index}`,
      node: (
        <div className={`${tileBase} border border-(--pp-border) bg-(--pp-surface)`}>
          <span className="flex items-start justify-between">
            <span
              className={`flex items-center justify-center rounded-lg ${isSmall ? "h-4 w-4" : "h-6 w-6"}`}
              style={{ backgroundColor: withAlpha(colors.accent, "1f"), color: colors.accent }}
            >
              <Icon size={isSmall ? 8 : 12} />
            </span>
            <ArrowUpRight size={isSmall ? 7 : 11} className="text-zinc-400" />
          </span>
          <span className="min-w-0 text-left leading-tight">
            <span className={`block truncate font-bold text-(--pp-heading) ${isSmall ? "text-[7px]" : "text-[11px]"}`}>{label}</span>
            {!isSmall && <span className="block truncate text-[8px]" style={{ color: colors.text }}>{host}</span>}
          </span>
        </div>
      ),
    });
  });

  return (
    <div className={`flex min-h-full flex-col ${isSmall ? "gap-1.5 px-2.5 py-3" : "gap-2 px-3 pb-3 pt-6"}`}>
      {/* Profile tile */}
      <div
        className={`relative overflow-hidden rounded-[var(--pp-card-radius,1.25rem)] text-left ${isSmall ? "p-2" : "p-3.5"}`}
        style={{ backgroundColor: withAlpha(colors.accent, "17") }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage: `radial-gradient(${withAlpha(colors.accent, "40")} 1px, transparent 1px)`,
            backgroundSize: isSmall ? "7px 7px" : "10px 10px",
          }}
        />
        <div
          aria-hidden
          className={`pointer-events-none absolute rounded-full border ${isSmall ? "-right-6 -top-6 h-16 w-16" : "-right-10 -top-10 h-28 w-28"}`}
          style={{ borderColor: withAlpha(colors.accent, "33") }}
        />
        <div className="relative flex items-start justify-between">
          <PreviewAvatar src={data.avatar} borderColor="#ffffff" className={`${isSmall ? "h-8 w-8" : "h-12 w-12"} shadow-md`} />
          <span
            className={`rounded-full bg-white/80 font-semibold shadow-sm ${isSmall ? "px-1.5 py-0.5 text-[6px]" : "px-2 py-0.5 text-[9px]"}`}
            style={{ color: colors.username }}
          >
            @{data.username}
          </span>
        </div>
        <p
          className={`relative line-clamp-2 font-black leading-[1.1] tracking-tight text-(--pp-heading) ${
            isSmall ? "mt-1.5 text-[11px]" : "mt-2.5 text-[18px]"
          }`}
        >
          {data.name}
        </p>
        {!isSmall && data.bio && (
          <p className="relative mt-1 line-clamp-2 text-[10px] leading-[1.45]" style={{ color: colors.text }}>
            {data.bio}
          </p>
        )}
      </div>

      {/* Featured link */}
      {featured && (
        <div
          className={`relative overflow-hidden rounded-[var(--pp-card-radius,1.25rem)] text-left text-white ${isSmall ? "p-2" : "p-3"}`}
          style={{ background: `linear-gradient(135deg, ${colors.accent}, color-mix(in srgb, ${colors.accent} 70%, black))` }}
        >
          <div aria-hidden className={`pointer-events-none absolute rounded-full border border-white/15 ${isSmall ? "-bottom-8 -right-4 h-16 w-16" : "-bottom-12 -right-6 h-28 w-28"}`} />
          <div aria-hidden className={`pointer-events-none absolute rounded-full border border-white/10 ${isSmall ? "-bottom-12 -right-8 h-24 w-24" : "-bottom-20 -right-12 h-44 w-44"}`} />
          <div className="relative flex items-start justify-between">
            <span className={`flex items-center justify-center rounded-lg bg-white/20 ${isSmall ? "h-5 w-5" : "h-8 w-8"}`}>
              <featured.icon size={isSmall ? 10 : 15} />
            </span>
            <ArrowUpRight size={isSmall ? 10 : 16} />
          </div>
          <p className={`relative ${kicker} text-white/70 ${isSmall ? "mt-1" : "mt-2"}`}>Featured</p>
          <p className={`relative truncate font-bold ${isSmall ? "text-[10px]" : "text-sm"}`}>{featured.label}</p>
          {!isSmall && <p className="relative truncate text-[9px] text-white/75">{featured.host}</p>}
        </div>
      )}

      {/* Small tiles */}
      {tiles.length > 0 && (
        <div className={`grid grid-cols-2 ${isSmall ? "gap-1.5" : "gap-2"}`}>
          {tiles.map((tile, index) => (
            <div key={tile.key} className={tiles.length % 2 === 1 && index === tiles.length - 1 ? "col-span-2" : ""}>
              {tile.node}
            </div>
          ))}
        </div>
      )}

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
    <div className={`flex min-h-full flex-col text-left ${isSmall ? "px-3 py-3" : "px-5 pb-3 pt-6"}`}>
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
