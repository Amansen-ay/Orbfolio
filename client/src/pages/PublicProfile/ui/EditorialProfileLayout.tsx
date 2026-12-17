import { ArrowUpRight, MapPin } from "lucide-react";
import type { PublicLink, PublicProfile } from "@/shared/api/publicProfile";
import { AudioPlayer, CompactAudio, PageFlow, isFeaturedBlock, type BlockComponents } from "@/shared/ui/PageBlocks";
import { resizedImage } from "@/shared/config/blockEmbeds";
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

/**
 * Editorial's own versions of the blocks that need more than tokens: section rules, a big featured row,
 * a thin audio line and large serif text. Video and photos use the shared cards (square, edge to edge).
 */
function editorialComponents(desktop: boolean, numbered: boolean): Partial<BlockComponents> {
  return {
    header: ({ block, number }) => (
      <div className="flex items-baseline gap-3 border-t-2 border-(--pp-heading) pt-3">
        <h2 className={`${KICKER} min-w-0 flex-1 truncate text-(--pp-heading)`}>{block.data.text}</h2>
        <span className={`${KICKER} shrink-0 text-(--pp-accent)`}>Section · {count(number)}</span>
      </div>
    ),
    featured: ({ link, index }) => {
      const href = safeHref(link.url);
      if (!href) return null;
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`group flex items-center gap-5 border-y-2 border-(--pp-heading) focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/20 ${desktop ? "py-6" : "py-4"}`}
        >
          <span className="min-w-0 flex-1">
            <span className={`${KICKER} text-(--pp-accent)`}>{numbered ? `${count(index + 1)} · Featured` : "Featured"}</span>
            <span className={`mt-1 block font-black leading-tight tracking-[-0.02em] text-(--pp-heading) transition-colors group-hover:text-(--pp-accent) ${desktop ? "text-4xl" : "text-2xl"}`}>
              {link.title}
            </span>
            <span className="mt-1 block truncate text-sm text-(--pp-text)">{displayHost(link.url)}</span>
          </span>
          {link.thumbnail ? (
            <img
              src={resizedImage(link.thumbnail, 480)}
              alt=""
              loading="lazy"
              decoding="async"
              className={`shrink-0 object-cover ${desktop ? "aspect-[4/3] w-48" : "aspect-square w-24"}`}
            />
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-(--pp-accent) text-white transition-transform duration-200 group-hover:rotate-45">
              <ArrowUpRight size={20} />
            </span>
          )}
        </a>
      );
    },
    music: ({ block }) =>
      isFeaturedBlock(block) ? (
        <div className="border-b border-(--pp-border) pb-3">
          <AudioPlayer block={block} thin />
        </div>
      ) : (
        <CompactAudio block={block} />
      ),
    text: ({ block }) => (
      <section className="border-l-2 border-(--pp-accent) pl-5">
        {block.data.heading && (
          <h2 className={`font-black tracking-[-0.02em] text-(--pp-heading) ${desktop ? "text-3xl" : "text-2xl"}`}>{block.data.heading}</h2>
        )}
        <p
          className={`whitespace-pre-line break-words text-(--pp-heading) [font-family:var(--pb-heading-font)] ${block.data.heading ? "mt-2" : ""} ${
            desktop ? "text-2xl leading-10" : "text-xl leading-9"
          }`}
        >
          {block.data.body}
        </p>
      </section>
    ),
  };
}

/** Numbered links separated by thin rules, like a magazine's table of contents. */
function NumberedLinks({ links, start, desktop, numbered }: { links: PublicLink[]; start: number; desktop: boolean; numbered: boolean }) {
  return (
    <ol>
      {links.map((link, index) => (
        <li key={link.id} className="fade-up" style={{ animationDelay: `${140 + (start + index) * 50}ms` }}>
          <a
            href={safeHref(link.url)}
            target="_blank"
            rel="noopener noreferrer"
            className={`group flex items-center border-b border-(--pp-border) transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/20 ${link.highlight ? "pp-highlight" : ""} ${
              desktop ? `gap-6 py-5 ${start + index === 0 ? "pt-0" : ""}` : "gap-4 py-4"
            }`}
          >
            {numbered && (
              <span className={`shrink-0 font-mono text-sm font-bold text-(--pp-accent) ${desktop ? "w-7" : "w-6"}`}>
                {count(start + index + 1)}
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

  const linkList = (isDesktop: boolean) => (
    <PageFlow
      template="editorial"
      links={links}
      allLinks={profile.links}
      blocks={profile.blocks}
      components={editorialComponents(isDesktop, numbered)}
      empty={<p className="border-b border-(--pp-border) py-6 text-(--pp-text)">No links yet. Check back soon!</p>}
      renderLinks={(run, start) => <NumberedLinks links={run} start={start} desktop={isDesktop} numbered={numbered} />}
    />
  );

  const masthead = (
    <div className="fade-up flex items-center justify-between border-b-2 border-(--pp-heading) pb-3">
      <div className="flex min-w-0 items-center gap-3">
        <ProfileAvatar src={profile.avatar} name={name} sizeClass={desktop ? "h-12 w-12 text-base" : "h-16 w-16 text-lg"} />
        {profile.username && <p className={`${KICKER} truncate text-(--pp-username-on-bg)`}>@{profile.username}</p>}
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
      <div className="mx-auto flex min-h-[var(--pp-vh,100dvh)] max-w-6xl flex-col px-12">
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
          <div className="min-w-0">
            {linkList(true)}
          </div>
        </main>

        {/* The rule sits apart so the footer's floating button can use the whole column. */}
        <div className="border-t border-(--pp-border)" />
        <ProfileFooter align="start" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[var(--pp-vh,100dvh)] max-w-xl flex-col px-6">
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
          <div className="mt-2">{linkList(false)}</div>
        </section>
      </main>

      {/* The rule sits apart so the footer's floating button can use the whole column. */}
      <div className="border-t border-(--pp-border)" />
      <ProfileFooter />
    </div>
  );
}
