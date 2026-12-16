import type { CSSProperties } from "react";
import { Link2 } from "lucide-react";
import type { PublicLink, PublicProfile } from "@/shared/api/publicProfile";
import { getLinkVisual } from "@/widgets/MyLinksContent/ui/linkVisual";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";
import { isSocialLink, safeHref } from "../linkUtils";
import { ProfileFooter, ProfileTopBar } from "./ProfileChrome";
import { effectScale, type AppearanceOptions } from "@/shared/config/appearanceOptions";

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
  button: string;
};

const VARIANTS: Record<CenteredVariant, VariantStyle> = {
  soft: {
    page: {
      background:
        "radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--pp-accent) 14%, transparent), transparent 55%), var(--pp-bg)",
    },
    tone: "light",
    heading: "text-(--pp-heading)",
    text: "text-(--pp-text)",
    username: "text-(--pp-username)",
    avatarRing: "shadow-[0_20px_50px_rgba(15,23,42,0.18)]",
    button:
      "h-16 rounded-[var(--pp-btn-radius,1rem)] border border-(--pp-border) bg-(--pp-surface) text-(--pp-heading) shadow-[0_6px_20px_rgba(15,23,42,0.06)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.1)]",
  },
  gradient: {
    page: {
      background:
        "linear-gradient(180deg, var(--pp-accent), color-mix(in srgb, var(--pp-accent) 45%, #ffffff))",
    },
    tone: "dark",
    heading: "text-white",
    text: "text-white/85",
    username: "text-white",
    avatarRing: "ring-4 ring-white/70 shadow-xl",
    button: "h-14 rounded-[var(--pp-btn-radius,0.375rem)] border-2 border-white/85 text-white hover:bg-white/15",
  },
  glass: {
    page: { background: "var(--pp-bg)" },
    tone: "light",
    heading: "text-(--pp-heading)",
    text: "text-(--pp-text)",
    username: "text-(--pp-username)",
    avatarRing: "ring-4 ring-white/80 shadow-xl",
    button:
      "h-13 rounded-[var(--pp-btn-radius,9999px)] border border-white/80 bg-white/50 text-sm uppercase tracking-[0.12em] text-(--pp-heading) shadow-sm backdrop-blur-md hover:bg-white/70",
  },
  dusk: {
    page: {
      background:
        "radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--pp-accent) 35%, transparent), transparent 55%), color-mix(in srgb, var(--pp-bg) 6%, #0b0b0e)",
    },
    tone: "dark",
    heading: "text-white",
    text: "text-white/70",
    username: "text-(--pp-username)",
    avatarRing: "ring-4 ring-(--pp-accent) shadow-[0_0_40px_color-mix(in_srgb,var(--pp-accent)_45%,transparent)]",
    button: "h-14 rounded-[var(--pp-btn-radius,0.75rem)] bg-(--pp-accent) text-white hover:brightness-110",
  },
};

function LinkButton({ link, variant, index }: { link: PublicLink; variant: CenteredVariant; index: number }) {
  const style = VARIANTS[variant];
  const visual = variant === "soft" ? getLinkVisual(link.url) : null;

  return (
    <a
      href={safeHref(link.url)}
      target="_blank"
      rel="noopener noreferrer"
      className={`fade-up relative flex items-center justify-center px-16 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50 ${style.button}`}
      style={{ animationDelay: `${120 + index * 50}ms` }}
    >
      {visual ? (
        <span className={`absolute left-2.5 flex h-11 w-11 items-center justify-center rounded-xl text-lg text-zinc-800 ${visual.background}`}>
          {visual.icon}
        </span>
      ) : (
        <span className="absolute left-5 opacity-90 [&_svg]:h-[18px] [&_svg]:w-[18px]">{getPreviewIcon(link.url)}</span>
      )}
      <span className="truncate">{link.title}</span>
    </a>
  );
}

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
  const style = VARIANTS[variant];
  const options = profile.appearance?.options ?? {};
  const links = profile.links.filter((link) => safeHref(link.url));
  const showsSocialIcons = (variant === "glass" || variant === "dusk") && options.showSocials !== false;
  const socialLinks = showsSocialIcons ? links.filter((link) => isSocialLink(link.url)).slice(0, 6) : [];
  const buttonLinks = showsSocialIcons ? links.filter((link) => !socialLinks.includes(link)) : links;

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
    <div className="relative min-h-dvh overflow-hidden" style={pageBackground(variant, options)}>
      {/* Frosted Glass: soft color blobs behind everything */}
      {variant === "glass" && (
        <div aria-hidden className="pointer-events-none fixed inset-0">
          <div className="absolute -left-[15%] top-[5%] h-[45vh] w-[60vw] rounded-full blur-[90px]" style={blob("var(--pp-accent)", 35, options)} />
          <div className="absolute -right-[15%] top-[35%] h-[45vh] w-[60vw] rounded-full blur-[90px]" style={blob("var(--pp-username)", 25, options)} />
          <div className="absolute bottom-[-10%] left-[15%] h-[40vh] w-[55vw] rounded-full blur-[90px]" style={blob("var(--pp-accent)", 20, options)} />
        </div>
      )}

      <div className={`relative mx-auto flex min-h-dvh flex-col px-5 ${desktop ? "max-w-3xl" : "max-w-xl"}`}>
        <ProfileTopBar profile={profile} name={name} tone={style.tone} />

        <main className={`flex flex-1 flex-col items-center pb-12 text-center ${desktop ? "pt-10" : "pt-6"}`}>
          {/* Photo */}
          <div className={`fade-up overflow-hidden rounded-[var(--pp-avatar-radius,9999px)] ${style.avatarRing} ${variant === "soft" ? "h-36 w-36" : "h-28 w-28"}`}>
            {profile.avatar ? (
              <img src={profile.avatar} alt={name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-(--pp-accent) text-4xl font-black text-white">
                {name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* Identity: Soft Pill leads with the @username */}
          {variant === "soft" ? (
            <>
              <h1 className={`fade-up mt-6 break-words text-3xl font-black tracking-[-0.02em] ${style.heading}`} style={{ animationDelay: "50ms" }}>
                @{profile.username ?? name}
              </h1>
              <p className={`fade-up mt-1 text-sm font-semibold ${style.text}`} style={{ animationDelay: "70ms" }}>{name}</p>
            </>
          ) : (
            <>
              <h1 className={`fade-up mt-6 break-words text-3xl font-black tracking-[-0.02em] ${style.heading}`} style={{ animationDelay: "50ms" }}>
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
            <p className={`fade-up mt-3 max-w-md whitespace-pre-line break-words leading-7 ${style.text}`} style={{ animationDelay: "90ms" }}>
              {profile.bio}
            </p>
          )}

          {variant === "glass" && socialRow}

          {/* Links */}
          <div className={`mt-8 w-full ${desktop ? "grid grid-cols-2 gap-4" : "flex flex-col gap-3.5"}`}>
            {buttonLinks.map((link, index) => (
              <LinkButton key={link.id} link={link} variant={variant} index={index} />
            ))}
          </div>

          {links.length === 0 && (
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
