import { socialStyle, splitSocials } from "@/shared/config/appearanceOptions";
import { ArrowUpRight, ExternalLink, MapPin } from "lucide-react";
import { displayProfileUrl } from "@/shared/config/site";
import { resolveProfile, withAlpha, type LinkSource, type ResolvedProfile } from "../model/previewProfile";
import { PreviewAvatar } from "./PreviewAvatar";
import { OrbitBanner } from "@/shared/ui/OrbitBanner";
import { CenteredPreviewBody, type CenteredVariant } from "./CenteredPreviewBody";
import { PhotoPreviewBody } from "./PhotoPreviewBody";
import type { PhotoVariant } from "@/shared/config/photoTemplates";
import { optionStyleVars, type AppearanceOptions } from "@/shared/config/appearanceOptions";
import { profileThemeStyle, themeFromAppearance } from "@/shared/config/profileTheme";
import type { AppearanceColors, PreviewProfile } from "./TemplatePreviewPhone";
import { DESKTOP_PREVIEW_HEIGHT, DESKTOP_PREVIEW_WIDTH } from "../model/devices";

export type DesktopTemplateVariant = "classic" | "split" | "bento" | "editorial" | "soft" | "gradient" | "glass" | "dusk" | "backdrop" | "sunlit" | "boutique" | "marble";

const LINK_SLOTS: Record<DesktopTemplateVariant, number> = {
  classic: 4,
  split: 6,
  bento: 6,
  editorial: 5,
  soft: 6,
  gradient: 6,
  glass: 12,
  dusk: 12,
  backdrop: 12,
  sunlit: 12,
  boutique: 12,
  marble: 12,
};

function centered(variant: CenteredVariant) {
  return function CenteredBody({ colors, data, options }: BodyProps) {
    return <CenteredPreviewBody variant={variant} colors={colors} data={data} options={options} size="desktop" />;
  };
}

function photo(variant: PhotoVariant) {
  return function PhotoBody({ colors, data, options }: BodyProps) {
    return <PhotoPreviewBody variant={variant} colors={colors} data={data} options={options} size="desktop" />;
  };
}

const BODIES: Record<DesktopTemplateVariant, (props: BodyProps) => React.JSX.Element> = {
  classic: ClassicBody,
  split: SplitBody,
  bento: BentoBoardBody,
  editorial: EditorialSpreadBody,
  soft: centered("soft"),
  gradient: centered("gradient"),
  glass: centered("glass"),
  dusk: centered("dusk"),
  backdrop: photo("backdrop"),
  sunlit: photo("sunlit"),
  boutique: photo("boutique"),
  marble: photo("marble"),
};

type TemplatePreviewDesktopProps = {
  template: DesktopTemplateVariant;
  colors: AppearanceColors;
  profile?: PreviewProfile;
  /** Banner image URL for Split Showcase; the default Orbfolio banner when missing. */
  banner?: string;
  /** Customize settings: font, shapes, what to show and template extras. */
  options?: AppearanceOptions;
  links?: LinkSource;
};

/** A browser window showing the public page as it looks on a computer. */
export function TemplatePreviewDesktop({ template, colors, profile, banner, options = {}, links = "mixed" }: TemplatePreviewDesktopProps) {
  const data = resolveProfile(profile, LINK_SLOTS[template], options, links);
  const Body = BODIES[template];

  return (
    <div
      className="flex flex-col overflow-hidden rounded-xl border border-zinc-700 bg-zinc-800 shadow-lg"
      style={{ width: DESKTOP_PREVIEW_WIDTH, height: DESKTOP_PREVIEW_HEIGHT }}
    >
      {/* Browser bar */}
      <div className="flex h-7 shrink-0 items-center gap-3 px-3">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
        </div>
        <div className="mx-auto flex h-4.5 w-56 items-center justify-center truncate rounded-md bg-zinc-900/70 px-2 text-[9px] text-zinc-400">
          {displayProfileUrl(data.username)}
        </div>
        <div className="w-[42px]" />
      </div>

      {/* Page */}
      <div className="relative min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{
          backgroundColor: colors.background,
          ...profileThemeStyle(themeFromAppearance(colors)),
          ...optionStyleVars(options),
        }}>
        <Body colors={colors} data={data} banner={banner} options={options} />
      </div>
    </div>
  );
}

type BodyProps = { colors: AppearanceColors; data: ResolvedProfile; banner?: string; options: AppearanceOptions };

function MadeWith({ colors, className = "" }: { colors: AppearanceColors; className?: string }) {
  return (
    <p className={`text-[9px] text-zinc-400 ${className}`}>
      Made with <span className="font-semibold" style={{ color: colors.accent }}>Orbfolio</span>
    </p>
  );
}

/** Mirrors the real public page: dark orbit cover, centered profile, one column of links. */
function ClassicBody({ colors, data }: BodyProps) {
  return (
    <div className="flex min-h-full flex-col items-center">
      {/* Cover */}
      <div className="absolute inset-x-0 top-0 h-20 overflow-hidden bg-zinc-950">
        <div
          className="absolute left-1/2 top-full h-40 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
          style={{ backgroundColor: withAlpha(colors.accent, "40") }}
        />
        {[90, 160, 240, 330].map((diameter, index) => (
          <div
            key={diameter}
            className="absolute left-1/2 top-full -translate-x-1/2 -translate-y-1/2 rounded-full border"
            style={{
              width: diameter,
              height: diameter,
              borderColor: `rgba(255,255,255,${0.16 - index * 0.03})`,
            }}
          />
        ))}
      </div>

      <div className="relative mt-[52px] rounded-[var(--pp-avatar-radius,9999px)] p-[3px]" style={{ backgroundColor: colors.accent }}>
        <div className="rounded-[var(--pp-avatar-radius,9999px)] p-[3px]" style={{ backgroundColor: colors.background }}>
          <PreviewAvatar src={data.avatar} borderColor="transparent" className="h-12 w-12 border-0" />
        </div>
      </div>

      <h2 className="mt-2 max-w-[70%] truncate text-base font-black text-(--pp-heading)">{data.name}</h2>
      <div className="mt-0.5 flex items-center gap-1.5 text-[9px]">
        <span className="font-semibold" style={{ color: colors.username }}>@{data.username}</span>
        {data.location && (
          <>
            <span className="h-0.5 w-0.5 rounded-full bg-zinc-400" />
        <span className="flex items-center gap-0.5" style={{ color: colors.text }}>
          <MapPin size={9} style={{ color: colors.accent }} />
          {data.location}
        </span>
          </>
        )}
      </div>
      {data.bio && (
        <p className="mt-1.5 line-clamp-1 max-w-[60%] text-center text-[10px]" style={{ color: colors.text }}>
          {data.bio}
        </p>
      )}

      <div className="mt-3 flex w-[300px] flex-col gap-1.5">
        {data.links.map(({ icon: Icon, label, host }, index) => (
          <div
            key={`${label}-${index}`}
            className="flex h-8 shrink-0 items-center gap-2 rounded-[var(--pp-btn-radius,0.5rem)] border border-(--pp-border) bg-(--pp-surface) px-1.5"
          >
            <span
              className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-md"
              style={{ backgroundColor: withAlpha(colors.accent, "1f"), color: colors.accent }}
            >
              <Icon size={11} />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[10px] font-semibold text-(--pp-heading)">{label}</span>
              <span className="block truncate text-[8px]" style={{ color: colors.text }}>{host}</span>
            </span>
            <ExternalLink size={10} className="mr-1 shrink-0" style={{ color: colors.text }} />
          </div>
        ))}
      </div>

      <MadeWith colors={colors} className="mt-auto pb-2.5" />
    </div>
  );
}

/** Profile panel on the left, a grid of link cards on the right: makes use of a wide screen. */
function SplitBody({ colors, data, banner, options }: BodyProps) {
  const { icons: socialLinks } = splitSocials(data.links, (link) => Boolean(link.social), socialStyle(options, "both"), 5);

  return (
    <div className="flex h-full">
      <aside
        className="flex w-[38%] shrink-0 flex-col items-center px-5 pt-8 text-center"
        style={{ backgroundColor: withAlpha(colors.accent, "14") }}
      >
        <PreviewAvatar src={data.avatar} borderColor={colors.accent} className="h-16 w-16" />
        <h2 className="mt-3 max-w-full truncate text-base font-black text-(--pp-heading)">{data.name}</h2>
        <p className="text-[10px] font-semibold" style={{ color: colors.username }}>@{data.username}</p>
        {data.bio && <p className="mt-2 line-clamp-3 text-[10px] leading-4" style={{ color: colors.text }}>{data.bio}</p>}
        {data.location && (
          <p className="mt-2 flex items-center gap-1 text-[9px]" style={{ color: colors.text }}>
            <MapPin size={9} style={{ color: colors.accent }} />
            {data.location}
          </p>
        )}
        {socialLinks.length > 0 && (
          <div className="mt-3 flex gap-2.5">
            {socialLinks.map(({ icon: Icon, label }, index) => (
              <Icon key={`${label}-${index}`} size={11} style={{ color: colors.username }} />
            ))}
          </div>
        )}
        <MadeWith colors={colors} className="mt-auto pb-3" />
      </aside>

      <section className="min-w-0 flex-1 px-5 pt-5">
        {/* Banner */}
        <div className="relative h-[72px] overflow-hidden rounded-xl">
          {banner ? (
            <img src={banner} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <OrbitBanner accent={colors.accent} />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent" />
          <p className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-black text-white">
            {options.bannerText ?? (
              <>
                Hey, I'm <span style={{ color: colors.accent }}>{data.name.split(" ")[0]}</span>!
              </>
            )}
          </p>
        </div>

        <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: colors.text }}>
          Links · {data.links.length}
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {data.links.map(({ icon: Icon, label, host }, index) => (
            <div
              key={`${label}-${index}`}
              className="flex h-[52px] flex-col justify-between rounded-[var(--pp-card-radius,0.5rem)] border border-(--pp-border) bg-(--pp-surface) p-2"
            >
              <span
                className="flex h-5.5 w-5.5 items-center justify-center rounded-md"
                style={{ backgroundColor: withAlpha(colors.accent, "1f"), color: colors.accent }}
              >
                <Icon size={11} />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[10px] font-semibold text-(--pp-heading)">{label}</span>
                <span className="block truncate text-[8px]" style={{ color: colors.text }}>{host}</span>
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/**
 * A board of tiles in different sizes. Row 1: profile (2x2) + featured link (2 wide).
 * Row 2: location + one link. Row 3: four links.
 */
function BentoBoardBody({ colors, data, options }: BodyProps) {
  const featured = options.featuredLink === false ? undefined : data.links[0];
  const rest = featured ? data.links.slice(1) : data.links;

  return (
    <div className="flex min-h-full flex-col p-4">
      <div className="grid min-h-0 flex-1 grid-cols-4 grid-rows-3 gap-2">
        <div
          className="col-span-2 row-span-2 flex flex-col justify-between rounded-[var(--pp-card-radius,0.75rem)] p-3.5"
          style={{ backgroundColor: withAlpha(colors.accent, "1a") }}
        >
          <PreviewAvatar src={data.avatar} borderColor={colors.accent} className="h-12 w-12" />
          <div className="min-w-0">
            <h2 className="truncate text-xl font-black leading-tight text-(--pp-heading)">{data.name}</h2>
            <p className="text-[10px] font-semibold" style={{ color: colors.username }}>@{data.username}</p>
            {data.bio && <p className="mt-1.5 line-clamp-2 text-[10px] leading-4" style={{ color: colors.text }}>{data.bio}</p>}
          </div>
        </div>

        {featured && (
          <div
            className="col-span-2 flex flex-col justify-between rounded-[var(--pp-card-radius,0.75rem)] p-3 text-white"
            style={{ backgroundColor: colors.accent }}
          >
            <div className="flex items-start justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20">
                <featured.icon size={13} />
              </span>
              <ArrowUpRight size={14} />
            </div>
            <div className="min-w-0">
              <p className="text-[8px] font-bold uppercase tracking-wider text-white/75">Featured</p>
              <p className="truncate text-sm font-bold">{featured.label}</p>
            </div>
          </div>
        )}

        {data.location && (
        <div className="flex flex-col justify-between rounded-[var(--pp-card-radius,0.75rem)] border border-(--pp-border) bg-(--pp-surface) p-2.5">
          <MapPin size={14} style={{ color: colors.accent }} />
          <p className="line-clamp-2 text-[9px] font-semibold leading-3.5 text-(--pp-heading)">{data.location}</p>
        </div>
        )}

        {rest.map(({ icon: Icon, label, host }, index) => (
          <div
            key={`${label}-${index}`}
            className="flex min-w-0 flex-col justify-between rounded-[var(--pp-card-radius,0.75rem)] border border-(--pp-border) bg-(--pp-surface) p-2.5"
          >
            <span
              className="flex h-6 w-6 items-center justify-center rounded-md"
              style={{ backgroundColor: withAlpha(colors.accent, "1f"), color: colors.accent }}
            >
              <Icon size={11} />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[10px] font-semibold text-(--pp-heading)">{label}</span>
              <span className="block truncate text-[8px]" style={{ color: colors.text }}>{host}</span>
            </span>
          </div>
        ))}
      </div>
      <MadeWith colors={colors} className="mt-2 text-right" />
    </div>
  );
}

/** Splits a name so its last word can be styled differently. */
function splitName(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  if (words.length < 2) return ["", name];
  return [words.slice(0, -1).join(" "), words[words.length - 1]];
}

/** Magazine spread: oversized name on the left, a numbered list of links on the right. */
function EditorialSpreadBody({ colors, data, options }: BodyProps) {
  const [first, last] = splitName(data.name);
  const numbered = options.numbering !== false;

  return (
    <div className="flex min-h-full flex-col px-10 pb-4 pt-6">
      {/* Masthead across both columns */}
      <div className="flex items-center justify-between border-b-2 border-(--pp-heading) pb-2">
        <div className="flex items-center gap-2">
          <PreviewAvatar src={data.avatar} borderColor={colors.accent} className="h-7 w-7" />
          <p className="text-[8px] font-bold uppercase tracking-[0.22em]" style={{ color: colors.username }}>
            @{data.username}
          </p>
        </div>
        <p className="text-[8px] font-bold uppercase tracking-[0.22em] text-(--pp-heading)">
          Selected links <span style={{ color: colors.accent }}>· {String(data.links.length).padStart(2, "0")}</span>
        </p>
      </div>

      {/* Name and links start on the same line */}
      <div className="grid min-h-0 flex-1 grid-cols-[1fr_1.15fr] gap-10 pt-4">
        <div className="min-w-0">
          <h2 className="text-[42px] font-black leading-none tracking-tight text-(--pp-heading)">
            {first && <span className="block truncate pb-[0.1em]">{first}</span>}
            <span className="block truncate pb-[0.1em]" style={{ color: colors.accent }}>{last}</span>
          </h2>
          <div className="mt-3 h-[3px] w-8" style={{ backgroundColor: colors.accent }} />
          {data.bio && <p className="mt-3 line-clamp-3 text-[10px] leading-[1.55]" style={{ color: colors.text }}>{data.bio}</p>}
          {data.location && (
            <p className="mt-2 flex items-center gap-1 text-[9px]" style={{ color: colors.text }}>
              <MapPin size={9} style={{ color: colors.accent }} />
              {data.location}
            </p>
          )}
        </div>

        <div className="min-w-0">
          {data.links.map(({ label, host }, index) => (
            <div
              key={`${label}-${index}`}
              className={`flex items-center gap-3 border-b border-(--pp-border) py-[7px] ${index === 0 ? "pt-0" : ""}`}
            >
              {numbered && (
                <span className="w-4 shrink-0 font-mono text-[9px] font-bold" style={{ color: colors.accent }}>
                  {String(index + 1).padStart(2, "0")}
                </span>
              )}
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[13px] font-bold text-(--pp-heading)">{label}</span>
                <span className="block truncate text-[8px]" style={{ color: colors.text }}>{host}</span>
              </span>
              <ArrowUpRight size={12} className="shrink-0 text-zinc-400" />
            </div>
          ))}
        </div>
      </div>

      {/* Footer rule */}
      <div className="flex items-center justify-between border-t border-(--pp-border) pt-2">
        <MadeWith colors={colors} />
        <p className="text-[8px] font-bold uppercase tracking-[0.22em] text-zinc-400">Orbfolio Editorial</p>
      </div>
    </div>
  );
}
