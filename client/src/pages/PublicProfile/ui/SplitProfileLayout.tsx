import { Link } from "react-router-dom";
import { ArrowRight, Link2, MapPin } from "lucide-react";
import { PageFlow } from "@/shared/ui/PageBlocks";
import type { PublicProfile } from "@/shared/api/publicProfile";
import { publicProfileUrl } from "@/shared/config/site";
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileLinkList } from "./ProfileLinkList";
import { ShareButton } from "./ShareButton";
import { OrbitBanner } from "@/shared/ui/OrbitBanner";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";
import { socialStyle, splitSocials } from "@/shared/config/appearanceOptions";
import { isSocialLink, safeHref } from "../linkUtils";

type SplitProfileLayoutProps = {
  profile: PublicProfile;
  name: string;
};

/**
 * The "Split Showcase" desktop template: the profile in a panel that stays put on the left,
 * the links in a two-column grid on the right.
 */
export function SplitProfileLayout({ profile, name }: SplitProfileLayoutProps) {
  const location = [profile.state, profile.country].filter(Boolean).join(", ");
  const linkCount = profile.links.length;
  // The label sits over links and blocks alike: count only links when that's all there is, else every item.
  const itemCount = linkCount + profile.blocks.filter((block) => block.type !== "header").length;
  const countLabel = profile.blocks.length > 0 ? "On this page" : "Links";
  const shownCount = profile.blocks.length > 0 ? itemCount : linkCount;
  const options = profile.appearance?.options ?? {};
  // Split shows social links both ways by default: icons by the name and cards in the grid.
  const { icons: socialLinks, rows: gridLinks } = splitSocials(
    profile.links,
    (link) => Boolean(safeHref(link.url)) && isSocialLink(link.url),
    socialStyle(options, "both")
  );

  return (
    <div className="flex min-h-[var(--pp-vh,100dvh)]">
      {/* Profile panel */}
      <aside className="sticky top-0 flex h-[var(--pp-vh,100dvh)] w-[400px] shrink-0 flex-col border-r border-(--pp-border) bg-(--pp-accent-soft) px-10 py-8 xl:w-[440px]">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-xl font-black tracking-tight text-(--pp-heading)">
            Orb<span className="text-(--pp-accent)">folio</span>
          </Link>
          <ShareButton url={publicProfileUrl(profile.username ?? "")} title={name} tone="light" />
        </div>

        <div className="my-auto flex flex-col items-center py-10 text-center">
          <div className="fade-up">
            <ProfileAvatar src={profile.avatar} name={name} gapClass="bg-(--pp-accent-soft)" />
          </div>

          <h1
            className="fade-up mt-6 break-words text-4xl font-black tracking-[-0.03em] text-(--pp-heading)"
            style={{ animationDelay: "50ms" }}
          >
            {name}
          </h1>

          {profile.username && (
            <p className="fade-up mt-2 text-sm font-semibold text-(--pp-username-on-bg)" style={{ animationDelay: "80ms" }}>
              @{profile.username}
            </p>
          )}

          {location && (
            <p
              className="fade-up mt-2 inline-flex items-center gap-1 text-sm text-(--pp-text)"
              style={{ animationDelay: "90ms" }}
            >
              <MapPin size={14} className="text-(--pp-accent)" />
              {location}
            </p>
          )}

          {profile.bio && (
            <p
              className="fade-up mt-5 whitespace-pre-line break-words text-base leading-7 text-(--pp-text)"
              style={{ animationDelay: "110ms" }}
            >
              {profile.bio}
            </p>
          )}

          {socialLinks.length > 0 && (
            <div className="fade-up mt-6 flex flex-wrap justify-center gap-2.5" style={{ animationDelay: "130ms" }}>
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={safeHref(link.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.title}
                  title={link.title}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-(--pp-border) bg-(--pp-surface) text-(--pp-username-on-bg) transition hover:-translate-y-0.5 hover:border-(--pp-accent)/50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/25 [&_svg]:h-4 [&_svg]:w-4"
                >
                  {getPreviewIcon(link.url)}
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-3 text-center">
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
        </div>
      </aside>

      {/* Links */}
      <main className="min-w-0 flex-1 px-12 pb-16 pt-8">
        <div className="mx-auto max-w-3xl">
          {/* Banner: the owner's image, or the default Orbfolio banner */}
          <section className="fade-up relative mb-8 h-40 overflow-hidden rounded-3xl shadow-[0_18px_40px_rgba(15,23,42,0.10)] xl:h-44">
            {profile.appearance?.banner ? (
              <img src={profile.appearance.banner} alt="" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <OrbitBanner accent="var(--pp-accent)" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
            <div className="absolute inset-y-0 left-0 flex max-w-[65%] flex-col justify-center px-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/70">Welcome</p>
              <h2 className="mt-1.5 break-words text-3xl font-black tracking-[-0.02em] text-white xl:text-4xl">
                {options.bannerText ?? (
                  <>
                    Hey, I'm <span className="text-(--pp-accent)">{name.split(" ")[0]}</span>!
                  </>
                )}
              </h2>
            </div>
          </section>

          <p className="fade-up flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-(--pp-text)">
            <span className="h-1.5 w-1.5 rounded-full bg-(--pp-accent) shadow-[0_0_8px_var(--pp-accent)]" />
            {countLabel}{shownCount > 0 && <span className="text-(--pp-accent)">· {shownCount}</span>}
          </p>

          <div className="mt-6">
            {linkCount > 0 || profile.blocks.length > 0 ? (
              <PageFlow
                template="split"
                links={gridLinks}
                blocks={profile.blocks}
                linkIcon={getPreviewIcon}
                renderLinks={(run, start) => <ProfileLinkList links={run} start={start} variant="grid" />}
              />
            ) : (
              <div className="fade-up flex flex-col items-center rounded-2xl border border-dashed border-(--pp-border) bg-(--pp-surface) px-6 py-16 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-(--pp-accent-soft) text-(--pp-accent)">
                  <Link2 size={20} />
                </span>
                <p className="mt-3 font-semibold text-(--pp-heading)">No links yet</p>
                <p className="mt-1 text-sm text-(--pp-text)">{name.split(" ")[0]} hasn't added any links. Check back soon!</p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
