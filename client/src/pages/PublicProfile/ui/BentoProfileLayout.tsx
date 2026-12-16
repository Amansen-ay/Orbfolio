import { ArrowUpRight, ExternalLink, Link2, MapPin } from "lucide-react";
import type { PublicLink, PublicProfile } from "@/shared/api/publicProfile";
import { getLinkVisual } from "@/widgets/MyLinksContent/ui/linkVisual";
import { displayHost, safeHref } from "../linkUtils";
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileFooter, ProfileTopBar } from "./ProfileChrome";

type BentoProfileLayoutProps = {
  profile: PublicProfile;
  name: string;
  /** Bento Board (computers) instead of Bento Pocket (phones). */
  desktop: boolean;
};

const TILE_LINK =
  "group rounded-[var(--pp-card-radius,22px)] transition-all duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/25";

/** The top link: a wide tile filled with the accent color. */
function FeaturedTile({ link, desktop }: { link: PublicLink; desktop: boolean }) {
  return (
    <a
      href={safeHref(link.url)}
      target="_blank"
      rel="noopener noreferrer"
      className={`${TILE_LINK} fade-up col-span-2 flex flex-col justify-between bg-(--pp-accent) text-white shadow-[0_18px_40px_color-mix(in_srgb,var(--pp-accent)_30%,transparent)] hover:shadow-[0_24px_50px_color-mix(in_srgb,var(--pp-accent)_40%,transparent)] ${
        desktop ? "p-7" : "min-h-32 p-5"
      }`}
      style={{ animationDelay: "120ms" }}
    >
      <div className="flex items-start justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 text-xl">
          {getLinkVisual(link.url).icon}
        </span>
        <ArrowUpRight size={22} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
      <div className="mt-4 min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/75">Featured</p>
        <p className={`truncate font-black ${desktop ? "text-3xl" : "text-xl"}`}>{link.title}</p>
        <p className="truncate text-sm text-white/80">{displayHost(link.url)}</p>
      </div>
    </a>
  );
}

function LinkTile({ link, index, desktop }: { link: PublicLink; index: number; desktop: boolean }) {
  const visual = getLinkVisual(link.url);
  return (
    <a
      href={safeHref(link.url)}
      target="_blank"
      rel="noopener noreferrer"
      className={`${TILE_LINK} fade-up flex min-w-0 flex-col justify-between border border-(--pp-border) bg-(--pp-surface) shadow-sm hover:border-(--pp-accent)/40 hover:shadow-md ${
        desktop ? "p-5" : "min-h-36 p-4"
      }`}
      style={{ animationDelay: `${160 + index * 50}ms` }}
    >
      <div className="flex items-start justify-between">
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg text-zinc-800 ${visual.background}`}>
          {visual.icon}
        </span>
        <ExternalLink size={16} className="text-(--pp-text) transition-colors group-hover:text-(--pp-accent)" />
      </div>
      <div className="mt-3 min-w-0">
        <p className="truncate font-bold text-(--pp-heading)">{link.title}</p>
        <p className="truncate text-xs text-(--pp-text)">{displayHost(link.url)}</p>
      </div>
    </a>
  );
}

function EmptyTile() {
  return (
    <div className="col-span-2 flex flex-col items-center justify-center rounded-[22px] border border-dashed border-(--pp-border) bg-(--pp-surface) p-8 text-center">
      <Link2 size={22} className="text-(--pp-accent)" />
      <p className="mt-2 font-semibold text-(--pp-heading)">No links yet</p>
      <p className="text-sm text-(--pp-text)">Check back soon!</p>
    </div>
  );
}

/**
 * The Bento templates: links as tiles of different sizes, the top link as a big featured tile.
 * Phones get a profile card and a two-column grid; computers get a four-column board.
 */
export function BentoProfileLayout({ profile, name, desktop }: BentoProfileLayoutProps) {
  const location = [profile.state, profile.country].filter(Boolean).join(", ");
  const links = profile.links.filter((link) => safeHref(link.url));
  // "Feature your first link" off: every link is a normal tile.
  const showFeatured = profile.appearance?.options?.featuredLink !== false;
  const featured = showFeatured ? links[0] : undefined;
  const rest = showFeatured ? links.slice(1) : links;
  const isEmpty = links.length === 0;

  if (desktop) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-10">
        <ProfileTopBar profile={profile} name={name} />

        <main className="grid flex-1 auto-rows-[200px] grid-cols-4 gap-4 pb-10 pt-4">
          {/* Profile */}
          <section className="fade-up col-span-2 row-span-2 flex flex-col justify-between rounded-[28px] bg-(--pp-accent-soft) p-9">
            <ProfileAvatar src={profile.avatar} name={name} sizeClass="h-24 w-24 text-3xl" gapClass="bg-(--pp-accent-soft)" />
            <div className="min-w-0">
              <h1 className="break-words text-5xl font-black tracking-[-0.03em] text-(--pp-heading)">{name}</h1>
              {profile.username && <p className="mt-2 font-semibold text-(--pp-username)">@{profile.username}</p>}
              {profile.bio && (
                <p className="mt-4 line-clamp-4 whitespace-pre-line text-lg leading-7 text-(--pp-text)">{profile.bio}</p>
              )}
            </div>
          </section>

          {featured && <FeaturedTile link={featured} desktop />}
          {isEmpty && <EmptyTile />}

          {location && (
            <div
              className="fade-up flex flex-col justify-between rounded-[var(--pp-card-radius,22px)] border border-(--pp-border) bg-(--pp-surface) p-5 shadow-sm"
              style={{ animationDelay: "140ms" }}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--pp-accent-soft) text-(--pp-accent)">
                <MapPin size={20} />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-(--pp-text)">Based in</p>
                <p className="mt-0.5 text-lg font-bold leading-snug text-(--pp-heading)">{location}</p>
              </div>
            </div>
          )}

          {rest.map((link, index) => (
            <LinkTile key={link.id} link={link} index={index} desktop />
          ))}
        </main>

        <ProfileFooter />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-5">
      <ProfileTopBar profile={profile} name={name} />

      <main className="flex-1 pb-10">
        {/* Profile card */}
        <section className="fade-up flex items-center gap-4 rounded-[28px] bg-(--pp-accent-soft) p-5">
          <ProfileAvatar src={profile.avatar} name={name} sizeClass="h-20 w-20 text-2xl" gapClass="bg-(--pp-accent-soft)" />
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-black leading-tight tracking-[-0.02em] text-(--pp-heading)">{name}</h1>
            {profile.username && <p className="text-sm font-semibold text-(--pp-username)">@{profile.username}</p>}
            {location && (
              <p className="mt-1 inline-flex items-center gap-1 text-sm text-(--pp-text)">
                <MapPin size={13} className="text-(--pp-accent)" />
                {location}
              </p>
            )}
          </div>
        </section>

        {profile.bio && (
          <p className="fade-up mt-4 whitespace-pre-line break-words px-1 leading-7 text-(--pp-text)" style={{ animationDelay: "60ms" }}>
            {profile.bio}
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          {featured && <FeaturedTile link={featured} desktop={false} />}
          {isEmpty && <EmptyTile />}
          {rest.map((link, index) => (
            <LinkTile key={link.id} link={link} index={index} desktop={false} />
          ))}
        </div>
      </main>

      <ProfileFooter />
    </div>
  );
}
