import type { CSSProperties } from "react";
import { Link2 } from "lucide-react";
import { PageFlow, SurfaceLinks } from "@/shared/ui/PageBlocks";
import { WHITE, inkOn } from "@/shared/config/contrast";
import { themeForProfile } from "../theme";
import type { PublicProfile } from "@/shared/api/publicProfile";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";
import { isSocialLink, safeHref } from "../linkUtils";
import { ProfileFooter, ProfileTopBar } from "./ProfileChrome";
import { effectScale, socialStyle, splitSocials, type AppearanceOptions } from "@/shared/config/appearanceOptions";

export type CenteredVariant = "soft" | "gradient" | "glass" | "dusk";

type CenteredProfileLayoutProps = {
  profile: PublicProfile;
  name: string;
  variant: CenteredVariant;
  /** Wider column with links in two columns. */
  desktop: boolean;
};

type VariantStyle = {
  page: CSSProperties;
  tone: "light" | "dark";
  heading: string;
  text: string;
  username: string;
  avatarRing: string;
};

/** Body text on light pages: the heading color softened by the owner's text color, still 4.5:1. */
const LIGHT_TEXT = "text-[color-mix(in_srgb,var(--pp-heading)_78%,var(--pp-text))]";

const VARIANTS: Record<CenteredVariant, VariantStyle> = {
  soft: {
    page: {
      background:
        "radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--pp-accent) 14%, transparent), transparent 55%), var(--pp-bg)",
    },
    tone: "light",
    heading: "text-(--pp-heading)",
    text: LIGHT_TEXT,
    username: "text-(--pp-username-on-bg)",
    avatarRing: "shadow-[0_20px_50px_rgba(15,23,42,0.18)]",
  },
  // Gradient Glow's page text follows the accent: white or near-black, whichever reads on it (see gradientStyle).
  gradient: {
    page: {},
    tone: "dark",
    heading: "text-(--pp-on-accent)",
    text: "text-(--pp-on-accent)",
    username: "text-(--pp-on-accent)",
    avatarRing: "ring-4 ring-white/70 shadow-xl",
  },
  glass: {
    page: { background: "var(--pp-bg)" },
    tone: "light",
    heading: "text-(--pp-heading)",
    text: LIGHT_TEXT,
    username: "text-(--pp-username-on-bg)",
    avatarRing: "ring-4 ring-white/80 shadow-xl",
  },
  dusk: {
    page: {},
    tone: "dark",
    heading: "text-white",
    text: "text-white/80",
    username: "text-(--pp-username-on-dark)",
    avatarRing: "ring-4 ring-(--pp-accent) shadow-[0_0_40px_color-mix(in_srgb,var(--pp-accent)_45%,transparent)]",
  },
};

/** The page background, with the Customize settings for Gradient Glow and Dusk applied. */
function pageBackground(variant: CenteredVariant, options: AppearanceOptions): CSSProperties {
  if (variant === "gradient") {
    const angle = options.gradientAngle === "diagonal" ? "135deg" : "180deg";
    const end = options.gradientEnd ?? "color-mix(in srgb, var(--pp-accent) 45%, #ffffff)";
    return { background: `linear-gradient(${angle}, var(--pp-accent), ${end})` };
  }
  if (variant === "dusk") {
    const glow = Math.round(35 * effectScale(options));
    return {
      background: `radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--pp-accent) ${glow}%, transparent), transparent 55%), color-mix(in srgb, var(--pp-bg) 6%, #0b0b0e)`,
    };
  }
  return VARIANTS[variant].page;
}

/** A Frosted Glass blob color, stronger or weaker with the effect setting. */
function blob(color: string, percent: number, options: AppearanceOptions): CSSProperties {
  return { backgroundColor: `color-mix(in srgb, ${color} ${Math.min(90, Math.round(percent * effectScale(options)))}%, transparent)` };
}

/**
 * Centered one-column templates: Soft Pill, Gradient Glow, Frosted Glass and Dusk.
 * Glass and Dusk show social links as icons and the rest as buttons; the others show every link as a button.
 */
export function CenteredProfileLayout({ profile, name, variant, desktop }: CenteredProfileLayoutProps) {
  // Gradient Glow: light chrome (top bar, footer) when the accent needs dark text.
  const gradientTone: VariantStyle["tone"] = inkOn(themeForProfile(profile).accent) === WHITE ? "dark" : "light";
  const style = variant === "gradient" ? { ...VARIANTS.gradient, tone: gradientTone } : VARIANTS[variant];
  const options = profile.appearance?.options ?? {};
  const links = profile.links.filter((link) => safeHref(link.url));
  // Frosted Glass and Dusk have an icon row (icons by default); Soft Pill and Gradient Glow show every link as a row.
  const hasIconRow = variant === "glass" || variant === "dusk";
  const { icons: socialLinks, rows: buttonLinks } = splitSocials(links, (link) => isSocialLink(link.url), hasIconRow ? socialStyle(options) : "rows");

  const socialRow = socialLinks.length > 0 && (
    <div className={`fade-up flex flex-wrap justify-center ${variant === "dusk" ? "mt-8 gap-6" : "mt-4 gap-2.5"}`} style={{ animationDelay: "100ms" }}>
      {socialLinks.map((link) => (
        <a
          key={link.id}
          href={safeHref(link.url)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.title}
          title={link.title}
          className={
            variant === "dusk"
              ? "text-white transition hover:-translate-y-0.5 hover:text-(--pp-accent) [&_svg]:h-7 [&_svg]:w-7"
              : "flex h-10 w-10 items-center justify-center rounded-full border border-(--pp-heading)/70 text-(--pp-heading) transition hover:bg-white/60 [&_svg]:h-4 [&_svg]:w-4"
          }
        >
          {getPreviewIcon(link.url)}
        </a>
      ))}
    </div>
  );

  return (
    <div className="relative min-h-[var(--pp-vh,100dvh)] overflow-hidden" style={pageBackground(variant, options)}>
      {/* Frosted Glass: soft color blobs behind everything */}
      {variant === "glass" && (
        <div aria-hidden className="pointer-events-none fixed inset-0">
          <div className="absolute -left-[15%] top-[5%] h-[45vh] w-[60vw] rounded-full blur-[90px]" style={blob("var(--pp-accent)", 35, options)} />
          <div className="absolute -right-[15%] top-[35%] h-[45vh] w-[60vw] rounded-full blur-[90px]" style={blob("var(--pp-username)", 25, options)} />
          <div className="absolute bottom-[-10%] left-[15%] h-[40vh] w-[55vw] rounded-full blur-[90px]" style={blob("var(--pp-accent)", 20, options)} />
        </div>
      )}

      <div className={`relative mx-auto flex min-h-[var(--pp-vh,100dvh)] flex-col px-4 ${desktop ? "max-w-[612px]" : "max-w-xl"}`}>
        <ProfileTopBar profile={profile} name={name} tone={style.tone} />

        <main className={`flex flex-1 flex-col items-center pb-4 text-center ${desktop ? "pt-10" : "pt-6"}`}>
          {/* Photo */}
          <div className={`fade-up overflow-hidden rounded-[var(--pp-avatar-radius,9999px)] ${style.avatarRing} h-24 w-24`}>
            {profile.avatar ? (
              <img src={profile.avatar} alt={name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-(--pp-accent) text-4xl font-black text-(--pp-on-accent)">
                {name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* Identity: Soft Pill leads with the @username */}
          {variant === "soft" ? (
            <>
              <h1 className={`fade-up mt-5 break-words text-[22px] font-bold leading-7 tracking-[-0.01em] ${style.heading}`} style={{ animationDelay: "50ms" }}>
                @{profile.username ?? name}
              </h1>
              <p className={`fade-up mt-1 text-sm font-semibold ${style.text}`} style={{ animationDelay: "70ms" }}>{name}</p>
            </>
          ) : (
            <>
              <h1 className={`fade-up mt-5 break-words text-[22px] font-bold leading-7 tracking-[-0.01em] ${style.heading}`} style={{ animationDelay: "50ms" }}>
                {name}
              </h1>
              {profile.username && (
                <p className={`fade-up mt-1 text-sm font-semibold ${style.username}`} style={{ animationDelay: "70ms" }}>
                  @{profile.username}
                </p>
              )}
            </>
          )}

          {profile.bio && (
            <p className={`fade-up mt-2 line-clamp-2 max-w-md whitespace-pre-line break-words text-[15px] leading-6 ${style.text}`} style={{ animationDelay: "90ms" }}>
              {profile.bio}
            </p>
          )}

          {variant === "glass" && socialRow}

          {/* Links */}
          <div className="mt-7 w-full">
            <PageFlow
              template={variant}
              links={buttonLinks}
              allLinks={profile.links}
              blocks={profile.blocks}
              linkIcon={getPreviewIcon}
              renderLinks={(run, start) => <SurfaceLinks links={run} start={start} linkIcon={getPreviewIcon} />}
            />
          </div>

          {links.length === 0 && profile.blocks.length === 0 && (
            <div className={`fade-up mt-2 flex flex-col items-center gap-2 ${style.text}`}>
              <Link2 size={22} />
              <p className="font-semibold">No links yet. Check back soon!</p>
            </div>
          )}

          {variant === "dusk" && socialRow}
        </main>

        <ProfileFooter tone={style.tone} />
      </div>
    </div>
  );
}
