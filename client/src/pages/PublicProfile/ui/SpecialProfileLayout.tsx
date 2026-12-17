import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight, Link2, MapPin } from "lucide-react";
import { PageFlow } from "@/shared/ui/PageBlocks";
import type { PublicProfile } from "@/shared/api/publicProfile";
import { publicProfileUrl } from "@/shared/config/site";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";
import { socialStyle, splitSocials } from "@/shared/config/appearanceOptions";
import { displayHost, isSocialLink, safeHref } from "../linkUtils";
import { ProfileAvatar } from "./ProfileAvatar";
import { ShareButton } from "./ShareButton";

type SpecialProfileLayoutProps = {
  profile: PublicProfile;
  name: string;
};

/** Plenty for a row or two; the rest stay in the link list below. */
const MAX_SOCIAL_ICONS = 10;

/** Header looks from Customize > Design: the card colors and the text color on top of it. */
const HEADER_STYLES = {
  gradient:
    "bg-[linear-gradient(140deg,var(--pp-accent),color-mix(in_srgb,var(--pp-accent)_55%,black))] text-white shadow-[0_24px_60px_color-mix(in_srgb,var(--pp-accent)_30%,transparent)]",
  solid: "bg-(--pp-accent) text-white shadow-[0_24px_60px_color-mix(in_srgb,var(--pp-accent)_30%,transparent)]",
  tint: "bg-(--pp-accent-soft) text-(--pp-heading) border border-(--pp-border)",
} as const;

/**
 * The "Orbfolio Special" phone template: a bold accent header with the profile, a row of social
 * icons taken from the user's social links, and a compact list of every link.
 */
export function SpecialProfileLayout({ profile, name }: SpecialProfileLayoutProps) {
  const location = [profile.state, profile.country].filter(Boolean).join(", ");
  const links = profile.links.filter((link) => safeHref(link.url));
  const options = profile.appearance?.options ?? {};
  // Special shows social links both ways by default: icons under the header and rows in the list.
  const { icons: socialLinks, rows: listLinks } = splitSocials(links, (link) => isSocialLink(link.url), socialStyle(options, "both"), MAX_SOCIAL_ICONS);
  const header = HEADER_STYLES[options.headerStyle ?? "gradient"];

  return (
    <div className="mx-auto flex min-h-[var(--pp-vh,100dvh)] max-w-[620px] flex-col px-5">
      {/* Top bar */}
      <header className="flex items-center justify-between py-5">
        <Link to="/" className="text-xl font-black tracking-tight text-(--pp-heading)">
          Orb<span className="text-(--pp-accent)">folio</span>
        </Link>
        <ShareButton url={publicProfileUrl(profile.username ?? "")} title={name} tone="light" />
      </header>

      <main className="flex-1 pb-10">
        {/* Bold header */}
        <section className={`fade-up relative overflow-hidden rounded-[28px] px-6 pb-12 pt-8 text-center ${header}`}>
          {/* Soft rings for depth */}
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/15" />
          <div aria-hidden className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full border border-white/10" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />

          <div className="relative flex flex-col items-center">
            <ProfileAvatar src={profile.avatar} name={name} sizeClass="h-24 w-24 text-3xl" gapClass="bg-white/25" />

            <h1 className="mt-4 break-words text-3xl font-black tracking-[-0.02em]">{name}</h1>

            {profile.username && <p className="mt-1 text-sm font-semibold opacity-85">@{profile.username}</p>}

            {location && (
              <p className="mt-2 inline-flex items-center gap-1 text-sm opacity-80">
                <MapPin size={14} />
                {location}
              </p>
            )}

            {profile.bio && (
              <p className="mt-4 max-w-sm whitespace-pre-line break-words text-[15px] leading-6 opacity-90">
                {profile.bio}
              </p>
            )}
          </div>
        </section>

        {/* Social icons, overlapping the header's bottom edge */}
        {socialLinks.length > 0 ? (
          <div className="relative -mt-6 flex flex-wrap justify-center gap-2.5 px-4">
            {socialLinks.map((link, index) => (
              <a
                key={link.id}
                href={safeHref(link.url)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.title}
                title={link.title}
                className="fade-up flex h-12 w-12 items-center justify-center rounded-full border border-(--pp-border) bg-(--pp-surface) text-(--pp-username-on-bg) shadow-md transition hover:-translate-y-0.5 hover:border-(--pp-accent)/50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/25 [&_svg]:h-[18px] [&_svg]:w-[18px]"
                style={{ animationDelay: `${80 + index * 40}ms` }}
              >
                {getPreviewIcon(link.url)}
              </a>
            ))}
          </div>
        ) : (
          <div className="h-2" />
        )}

        {/* Section label */}
        <div className="mt-8 flex items-center gap-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-(--pp-text)">
            Links{links.length > 0 && <span className="text-(--pp-accent)"> · {links.length}</span>}
          </span>
          <span className="h-px flex-1 bg-(--pp-border)" />
        </div>

        {/* Compact links */}
        {links.length > 0 || profile.blocks.length > 0 ? (
          <div className="mt-4">
          <PageFlow
            template="special"
            links={listLinks}
            allLinks={profile.links}
            blocks={profile.blocks}
            linkIcon={getPreviewIcon}
            renderLinks={(run, start) => (
          <ul className="flex flex-col gap-(--pb-gap)">
            {run.map((link, i) => (
              <li key={link.id} className="fade-up" style={{ animationDelay: `${140 + (start + i) * 50}ms` }}>
                <a
                  href={safeHref(link.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`pb-surface pp-press group flex min-h-14 items-center gap-3 px-4 py-2 ${link.highlight ? "pp-highlight" : ""} focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/20`}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center text-(--pb-heading) [&_img]:!h-5 [&_img]:!w-5 [&_svg]:h-5 [&_svg]:w-5">
                    {getPreviewIcon(link.url)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-semibold leading-6 text-(--pb-heading)">{link.title}</span>
                    <span className="block truncate text-[13px] leading-5 text-(--pb-muted)">{displayHost(link.url)}</span>
                  </span>
                  <ChevronRight
                    size={18}
                    className="shrink-0 text-(--pp-text) transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-(--pp-accent)"
                  />
                </a>
              </li>
            ))}
          </ul>
            )}
          />
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-(--pp-border) bg-(--pp-surface) px-6 py-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-(--pp-accent-soft) text-(--pp-accent)">
              <Link2 size={20} />
            </span>
            <p className="mt-3 font-semibold text-(--pp-heading)">No links yet</p>
            <p className="mt-1 text-sm text-(--pp-text)">{name.split(" ")[0]} hasn't added any links. Check back soon!</p>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="flex flex-col items-center gap-3 pb-8 text-center">
        <Link
          to="/register"
          className="group inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-zinc-900/10 transition hover:-translate-y-0.5 hover:bg-zinc-800"
        >
          Create your own Orbfolio
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
        <p className="text-xs text-(--pp-text)">
          Made with <span className="font-semibold text-(--pp-accent)">Orbfolio</span>
        </p>
      </footer>
    </div>
  );
}
