import { Link2 } from "lucide-react";
import type { PublicLink, PublicProfile } from "@/shared/api/publicProfile";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";
import {
  MARBLE_INK,
  PHOTO_TEXT_SHADOW,
  hasLightText,
  photoBackground,
  photoButton,
  photoShade,
  type PhotoVariant,
} from "@/shared/config/photoTemplates";
import { isSocialLink, safeHref } from "../linkUtils";
import { ProfileFooter, ProfileTopBar } from "./ProfileChrome";

type PhotoProfileLayoutProps = {
  profile: PublicProfile;
  name: string;
  variant: PhotoVariant;
  desktop: boolean;
};

const ACCENT = "var(--pp-accent)";

function LinkButton({ link, variant, index }: { link: PublicLink; variant: PhotoVariant; index: number }) {
  const look = photoButton(variant, index, ACCENT);
  const weight =
    variant === "boutique" ? "font-semibold uppercase tracking-[0.16em] text-xs" : variant === "backdrop" ? "font-medium" : "font-semibold";
  return (
    <a
      href={safeHref(link.url)}
      target="_blank"
      rel="noopener noreferrer"
      className={`fade-up relative flex h-14 items-center justify-center px-14 text-sm transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50 ${weight}`}
      style={{ ...look.style, borderRadius: `var(--pp-btn-radius, ${look.radius})`, textShadow: "none", animationDelay: `${120 + index * 50}ms` }}
    >
      {variant !== "boutique" && (
        <span className="absolute left-5 opacity-90 [&_svg]:h-[18px] [&_svg]:w-[18px]">{getPreviewIcon(link.url)}</span>
      )}
      <span className="truncate">{link.title}</span>
    </a>
  );
}

/**
 * Photo-style templates: Backdrop and Sunlit (photo behind the page), Boutique (slanted cover photo,
 * serif name, alternating buttons) and Marble (marbled color with a welcome greeting).
 */
export function PhotoProfileLayout({ profile, name, variant, desktop }: PhotoProfileLayoutProps) {
  const options = profile.appearance?.options ?? {};
  const links = profile.links.filter((link) => safeHref(link.url));
  const socialLinks = options.showSocials === false ? [] : links.filter((link) => isSocialLink(link.url)).slice(0, 6);
  const buttonLinks = links.filter((link) => !socialLinks.includes(link));
  const isBoutique = variant === "boutique";
  const isMarble = variant === "marble";
  const lightText = hasLightText(variant);
  const ink = lightText ? "#ffffff" : isMarble ? MARBLE_INK : undefined;
  const firstName = name.split(" ")[0];

  return (
    <div className="relative min-h-dvh overflow-hidden" style={isBoutique ? { backgroundColor: "var(--pp-bg)" } : undefined}>
      {/* Background: the whole page stays put while you scroll; Boutique gets a slanted cover */}
      {isBoutique ? (
        <div
          aria-hidden
          className={`absolute inset-x-0 top-0 ${desktop ? "h-80" : "h-64"}`}
          style={{ ...photoBackground(variant, ACCENT, options), clipPath: "polygon(0 0, 100% 0, 100% 72%, 0 100%)" }}
        />
      ) : (
        <div aria-hidden className="pointer-events-none fixed inset-0">
          <div className="absolute inset-0" style={photoBackground(variant, ACCENT, options)} />
          <div className="absolute inset-0" style={{ background: photoShade(variant, options) }} />
        </div>
      )}

      <div
        className={`relative mx-auto flex min-h-dvh flex-col px-5 ${variant === "backdrop" ? "max-w-md" : "max-w-xl"}`}
        style={{ color: ink, textShadow: lightText ? PHOTO_TEXT_SHADOW : undefined }}
      >
        <ProfileTopBar profile={profile} name={name} tone={lightText ? "dark" : "light"} />

        <main className={`flex flex-1 flex-col items-center pb-12 text-center ${isBoutique ? (desktop ? "pt-32" : "pt-24") : desktop ? "pt-10" : "pt-8"}`}>
          {/* Photo */}
          <div
            className={`fade-up overflow-hidden rounded-[var(--pp-avatar-radius,9999px)] shadow-xl ${
              isBoutique ? "h-32 w-32 ring-[6px] ring-(--pp-bg)" : isMarble ? "h-28 w-28 ring-4 ring-white/90" : "h-28 w-28 ring-4"
            }`}
            style={lightText ? { ["--tw-ring-color" as string]: "color-mix(in srgb, var(--pp-accent) 55%, #ffffff)" } : undefined}
          >
            {profile.avatar ? (
              <img src={profile.avatar} alt={name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-(--pp-accent) text-4xl font-black text-white">
                {name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* Identity */}
          {isMarble ? (
            <>
              <p className="fade-up mt-6 text-base font-medium" style={{ animationDelay: "50ms" }}>
                Welcome to{" "}
                <span className="rounded px-1.5 py-0.5 font-bold text-white" style={{ backgroundColor: MARBLE_INK }}>
                  {firstName}'s
                </span>{" "}
                site
              </p>
              <h1 className="fade-up mt-2 text-3xl font-black tracking-[-0.02em]" style={{ animationDelay: "70ms" }}>
                See what I'm up to
              </h1>
            </>
          ) : isBoutique ? (
            <>
              <h1
                className="fade-up mt-5 break-words text-5xl leading-tight text-(--pp-heading)"
                style={{ animationDelay: "50ms", fontFamily: options.font ? undefined : '"Playfair Display", Georgia, serif' }}
              >
                {name}
              </h1>
              {profile.username && (
                <p className="fade-up mt-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-(--pp-text)" style={{ animationDelay: "70ms" }}>
                  @{profile.username}
                </p>
              )}
            </>
          ) : (
            <h1 className="fade-up mt-5 break-words text-2xl font-semibold tracking-[-0.01em]" style={{ animationDelay: "50ms" }}>
              {name}
            </h1>
          )}

          {profile.bio && (
            <p
              className={`fade-up mt-2 max-w-sm whitespace-pre-line break-words leading-7 ${isBoutique ? "text-(--pp-text)" : ""}`}
              style={{ animationDelay: "90ms", opacity: isBoutique ? undefined : lightText ? 0.92 : 0.7 }}
            >
              {profile.bio}
            </p>
          )}

          {/* Links */}
          <div className="mt-8 flex w-full flex-col gap-3.5">
            {buttonLinks.map((link, index) => (
              <LinkButton key={link.id} link={link} variant={variant} index={index} />
            ))}
          </div>

          {links.length === 0 && (
            <div className={`fade-up mt-2 flex flex-col items-center gap-2 ${isBoutique ? "text-(--pp-text)" : ""}`}>
              <Link2 size={22} />
              <p className="font-semibold">No links yet. Check back soon!</p>
            </div>
          )}

          {/* Social icons */}
          {socialLinks.length > 0 && (
            <div className="fade-up mt-8 flex flex-wrap justify-center gap-5" style={{ animationDelay: "160ms" }}>
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={safeHref(link.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.title}
                  title={link.title}
                  className={
                    isBoutique
                      ? "flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-white transition hover:-translate-y-0.5 hover:bg-(--pp-accent) [&_svg]:h-4 [&_svg]:w-4"
                      : "transition hover:-translate-y-0.5 hover:opacity-75 [&_svg]:h-6 [&_svg]:w-6"
                  }
                >
                  {getPreviewIcon(link.url)}
                </a>
              ))}
            </div>
          )}
        </main>

        <ProfileFooter tone={lightText ? "dark" : "light"} />
      </div>
    </div>
  );
}
