import { ArrowUpRight, MapPin } from "lucide-react";
import type { PublicLink, PublicProfile } from "@/shared/api/publicProfile";
import { displayHost, safeHref, splitName } from "../linkUtils";
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileFooter, ProfileTopBar } from "./ProfileChrome";

type EditorialProfileLayoutProps = {
  profile: PublicProfile;
  name: string;
  /** Editorial Spread (computers) instead of Editorial Mono (phones). */
  desktop: boolean;
};

const count = (value: number) => String(value).padStart(2, "0");

/** Small caps label, like a magazine section header. */
const KICKER = "text-[11px] font-bold uppercase tracking-[0.22em]";

/** Numbered links separated by thin rules, like a magazine's table of contents. */
function NumberedLinks({ links, desktop, numbered }: { links: PublicLink[]; desktop: boolean; numbered: boolean }) {
  if (links.length === 0) {
    return <p className="border-b border-(--pp-border) py-6 text-(--pp-text)">No links yet. Check back soon!</p>;
  }

  return (
    <ol>
      {links.map((link, index) => (
        <li key={link.id} className="fade-up" style={{ animationDelay: `${140 + index * 50}ms` }}>
          <a
            href={safeHref(link.url)}
            target="_blank"
            rel="noopener noreferrer"
            className={`group flex items-center border-b border-(--pp-border) transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/20 ${
              desktop ? `gap-6 py-5 ${index === 0 ? "pt-0" : ""}` : "gap-4 py-4"
            }`}
          >
            {numbered && (
              <span className={`shrink-0 font-mono text-sm font-bold text-(--pp-accent) ${desktop ? "w-7" : "w-6"}`}>
                {count(index + 1)}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span
                className={`block truncate font-black tracking-[-0.02em] text-(--pp-heading) transition-colors group-hover:text-(--pp-accent) ${
                  desktop ? "text-[28px] leading-tight" : "text-lg leading-snug"
                }`}
              >
                {link.title}
              </span>
              <span className="block truncate text-sm text-(--pp-text)">{displayHost(link.url)}</span>
            </span>
            <span
              className={`flex shrink-0 items-center justify-center rounded-full border border-(--pp-border) text-(--pp-heading) transition-all duration-200 group-hover:rotate-45 group-hover:border-(--pp-accent) group-hover:bg-(--pp-accent) group-hover:text-white ${
                desktop ? "h-11 w-11" : "h-9 w-9"
              }`}
            >
              <ArrowUpRight size={desktop ? 19 : 16} />
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Oversized name with the last word in the accent color. Extra bottom room so letters like g and y aren't cut. */
function BigName({ name, desktop }: { name: string; desktop: boolean }) {
  const [first, last] = splitName(name);
  return (
    <h1
      className={`fade-up break-words font-black leading-none tracking-[-0.04em] text-(--pp-heading) ${
        desktop ? "text-7xl xl:text-[88px]" : "text-[42px]"
      }`}
      style={{ animationDelay: "50ms" }}
    >
      {first && <span className="block pb-[0.08em]">{first}</span>}
      <span className="block pb-[0.08em] text-(--pp-accent)">{last}</span>
    </h1>
  );
}

function Meta({ profile, desktop }: { profile: PublicProfile; desktop: boolean }) {
  const location = [profile.state, profile.country].filter(Boolean).join(", ");
  if (!profile.bio && !location) return null;
  return (
    <div className="fade-up mt-5 space-y-2" style={{ animationDelay: "90ms" }}>
      {profile.bio && (
        <p className={`whitespace-pre-line break-words text-(--pp-text) ${desktop ? "max-w-md text-lg leading-8" : "text-base leading-7"}`}>
          {profile.bio}
        </p>
      )}
      {location && (
        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-(--pp-text)">
          <MapPin size={14} className="text-(--pp-accent)" />
          {location}
        </p>
      )}
    </div>
  );
}

/**
 * The Editorial templates: big type and a numbered link list, no cards, laid out on a magazine grid.
 * A masthead rule runs across the top; on computers the name and the links start on the same line.
 */
export function EditorialProfileLayout({ profile, name, desktop }: EditorialProfileLayoutProps) {
  const links = profile.links.filter((link) => safeHref(link.url));
  const numbered = profile.appearance?.options?.numbering !== false;

  const masthead = (
    <div className="fade-up flex items-center justify-between border-b-2 border-(--pp-heading) pb-3">
      <div className="flex min-w-0 items-center gap-3">
        <ProfileAvatar src={profile.avatar} name={name} sizeClass={desktop ? "h-12 w-12 text-base" : "h-16 w-16 text-lg"} />
        {profile.username && <p className={`${KICKER} truncate text-(--pp-username)`}>@{profile.username}</p>}
      </div>
      {desktop && (
        <p className={`${KICKER} text-(--pp-heading)`}>
          Selected links <span className="text-(--pp-accent)">· {count(links.length)}</span>
        </p>
      )}
    </div>
  );

  if (desktop) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-12">
        <ProfileTopBar profile={profile} name={name} />
        {masthead}

        <main className="grid flex-1 grid-cols-[1fr_1.15fr] gap-20 pb-16 pt-10">
          <div className="min-w-0">
            <div className="sticky top-10">
              <BigName name={name} desktop />
              <div className="mt-6 h-1 w-14 bg-(--pp-accent)" />
              <Meta profile={profile} desktop />
            </div>
          </div>
          <NumberedLinks links={links} desktop numbered={numbered} />
        </main>

        <div className="border-t border-(--pp-border) pt-6">
          <ProfileFooter align="start" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-6">
      <ProfileTopBar profile={profile} name={name} />

      <main className="flex-1 pb-12">
        <div className="mt-2">{masthead}</div>

        <div className="mt-7">
          <BigName name={name} desktop={false} />
        </div>
        <Meta profile={profile} desktop={false} />

        <section className="mt-10">
          <p className={`${KICKER} flex items-center justify-between border-b border-(--pp-heading) pb-2 text-(--pp-heading)`}>
            Selected links
            <span className="text-(--pp-accent)">{count(links.length)}</span>
          </p>
          <NumberedLinks links={links} desktop={false} numbered={numbered} />
        </section>
      </main>

      <div className="border-t border-(--pp-border) pt-6">
        <ProfileFooter />
      </div>
    </div>
  );
}
