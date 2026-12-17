import { Fragment, type ReactNode } from "react";
import { ExternalLink, Link2, MapPin } from "lucide-react";
import type { PublicBlock, TileSize } from "@/shared/api/blocks";
import type { PublicLink, PublicProfile } from "@/shared/api/publicProfile";
import { blockTokenStyle, defaultTileSize, templateBlocks } from "@/shared/config/templateBlocks";
import {
  AudioPlayer,
  CompactAudio,
  CompactImage,
  CompactVideo,
  FeaturedLink,
  ImageGallery,
  SectionHeader,
  TextBlock,
  VideoCard,
  isFeatured,
  isFeaturedBlock,
  pageItems,
} from "@/shared/ui/PageBlocks";
import { getLinkVisual } from "@/widgets/MyLinksContent/ui/linkVisual";
import { socialStyle, splitSocials } from "@/shared/config/appearanceOptions";
import { displayHost, isSocialLink, safeHref } from "../linkUtils";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileFooter, ProfileTopBar } from "./ProfileChrome";

type BentoProfileLayoutProps = {
  profile: PublicProfile;
  name: string;
  /** Bento Board (computers) instead of Bento Pocket (phones). */
  desktop: boolean;
};

/** "row" is a header line; "strip" is a compact media row across the grid. */
type Span = TileSize | "row" | "strip";

/**
 * Tile spans. Rows are a small unit so a full-width header can be one short row while
 * a 1x1 tile is four rows: 4 x 38px + 3 x 16px gaps = 200px on computers.
 * On phones 2x2 tiles take the full width (both columns).
 */
const SPANS: Record<"desktop" | "phone", Record<Span, string>> = {
  desktop: {
    "1x1": "col-span-1 row-span-4",
    "2x1": "col-span-2 row-span-4",
    "2x2": "col-span-2 row-span-8",
    row: "col-span-4 row-span-1",
    strip: "col-span-2 row-span-2",
  },
  phone: {
    "1x1": "col-span-1 row-span-4",
    "2x1": "col-span-2 row-span-4",
    "2x2": "col-span-2 row-span-6",
    row: "col-span-2 row-span-1",
    strip: "col-span-2 row-span-2",
  },
};

const TILE_LINK =
  "pp-press group rounded-[var(--pp-card-radius,22px)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/25";

function LinkTile({ link, index, desktop }: { link: PublicLink; index: number; desktop: boolean }) {
  const visual = getLinkVisual(link.url);
  return (
    <a
      href={safeHref(link.url)}
      target="_blank"
      rel="noopener noreferrer"
      className={`${TILE_LINK} fade-up flex h-full min-w-0 flex-col justify-between border border-(--pp-border) bg-(--pp-surface) shadow-sm hover:border-(--pp-accent)/40 ${link.highlight ? "pp-highlight" : ""} ${
        desktop ? "p-5" : "p-4"
      }`}
      style={{ animationDelay: `${160 + index * 50}ms` }}
    >
      <div className="flex items-start justify-between">
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg text-zinc-800 ${visual.background}`}>{visual.icon}</span>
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
    <div className="col-span-2 row-span-4 flex flex-col items-center justify-center rounded-[22px] border border-dashed border-(--pp-border) bg-(--pp-surface) p-8 text-center">
      <Link2 size={22} className="text-(--pp-accent)" />
      <p className="mt-2 font-semibold text-(--pp-heading)">No links yet</p>
      <p className="text-sm text-(--pp-text)">Check back soon!</p>
    </div>
  );
}

/** A block drawn to fill its tile. */
function BlockTile({ block }: { block: PublicBlock }) {
  const { tokens } = templateBlocks("bento");
  switch (block.type) {
    case "header":
      return (
        <div className="flex h-full items-end pb-1">
          <SectionHeader block={block} align="left" />
        </div>
      );
    case "video":
      return isFeaturedBlock(block) || block.size ? <VideoCard block={block} fill /> : <CompactVideo block={block} fill />;
    case "music":
      return isFeaturedBlock(block) || block.size ? <AudioPlayer block={block} fill /> : <CompactAudio block={block} fill />;
    case "gallery":
      return isFeaturedBlock(block) || block.size ? <ImageGallery block={block} fill /> : <CompactImage block={block} fill />;
    case "text":
      return <TextBlock block={block} onSurface={tokens.textOnSurface} align="left" fill />;
  }
}

/**
 * The Bento templates: one grid of tiles in page order: links, featured links, videos, audio, photos, text and
 * section headers, each at its own size (the owner's pick, or the type's default). `dense` packing fills gaps.
 * Phones get a profile card above a two-column grid; computers get a four-column board with the profile inside.
 */
export function BentoProfileLayout({ profile, name, desktop }: BentoProfileLayoutProps) {
  const location = [profile.state, profile.country].filter(Boolean).join(", ");
  const links = profile.links.filter((link) => safeHref(link.url));
  const { tokens } = templateBlocks("bento");
  // "Feature your first link" (on unless turned off) makes the top link a big tile, as before.
  const featureFirst = profile.appearance?.options?.featuredLink !== false;
  const firstId = links[0]?.id;
  const featured = (link: PublicLink) => isFeatured(link) || (featureFirst && link.id === firstId);

  // Phones gather social links into one icon tile (by default), as separate tiles, or both.
  const { icons: socials, rows: tileLinks } = splitSocials(
    links,
    (link) => !featured(link) && isSocialLink(link.url),
    desktop ? "rows" : socialStyle(profile.appearance?.options)
  );
  const items = pageItems(tileLinks, profile.links, profile.blocks);
  const isEmpty = links.length === 0 && profile.blocks.length === 0;
  const spans = SPANS[desktop ? "desktop" : "phone"];
  const KICKER = "text-[10px] font-bold uppercase tracking-[0.16em]";

  function sizeOf(kind: Parameters<typeof defaultTileSize>[0], size?: TileSize): Span {
    if (kind === "header") return "row";
    return size ?? defaultTileSize(kind);
  }

  /** Compact media is a strip until the owner picks a tile size; featured media gets the type's big tile. */
  function blockSpan(block: PublicBlock): Span {
    if (block.size) return block.size;
    const isMedia = block.type === "video" || block.type === "music" || block.type === "gallery";
    if (isMedia) return isFeaturedBlock(block) ? (block.type === "music" ? "2x1" : "2x2") : "strip";
    // A line or two of text gets a slim tile instead of an empty half-screen one.
    if (block.type === "text" && !block.data.heading && block.data.body.length <= 90 && !block.data.body.includes("\n")) return "strip";
    return sizeOf(block.type, block.size);
  }

  const tiles: ReactNode[] = items.map((item) => {
    if (item.kind === "link") {
      const isBig = featured(item.link);
      return (
        <div key={item.link.id} className={spans[sizeOf(isBig ? "featured" : "link", item.link.size)]}>
          {isBig ? (
            <div className="fade-up h-full" style={{ animationDelay: "120ms" }}>
              <FeaturedLink link={item.link} icon={getLinkVisual(item.link.url).icon} fill />
            </div>
          ) : (
            <LinkTile link={item.link} index={item.index} desktop={desktop} />
          )}
        </div>
      );
    }
    const { block } = item;
    return (
      <div key={block.id} className={`fade-up ${spans[blockSpan(block)]}`} style={{ animationDelay: "180ms" }}>
        <BlockTile block={block} />
      </div>
    );
  });

  const locationTile =
    location &&
    (desktop ? (
      <div
        key="location"
        className={`fade-up flex flex-col justify-between rounded-[var(--pp-card-radius,22px)] border border-(--pp-border) bg-(--pp-surface) p-5 shadow-sm ${spans["1x1"]}`}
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
    ) : (
      // Phones: a slim full-width strip, so it never leaves half a row empty beside it.
      <div
        key="location"
        className={`fade-up flex items-center gap-3 rounded-[var(--pp-card-radius,22px)] border border-(--pp-border) bg-(--pp-surface) px-4 shadow-sm ${spans.strip}`}
        style={{ animationDelay: "140ms" }}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-(--pp-accent-soft) text-(--pp-accent)">
          <MapPin size={18} />
        </span>
        <div className="min-w-0">
          <p className={`${KICKER} text-(--pp-text)`}>Based in</p>
          <p className="truncate font-bold leading-snug text-(--pp-heading)">{location}</p>
        </div>
      </div>
    ));

  const socialsTile = socials.length > 0 && (
    <div
      key="socials"
      className={`fade-up flex flex-col justify-between rounded-[var(--pp-card-radius,22px)] bg-zinc-900 p-4 text-white shadow-sm ${spans["1x1"]}`}
      style={{ animationDelay: "160ms" }}
    >
      <p className={`${KICKER} text-white/55`}>Find me on</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {socials.map((link) => (
          <a
            key={link.id}
            href={safeHref(link.url)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.title}
            title={link.title}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 [&_svg]:h-4 [&_svg]:w-4"
          >
            {getPreviewIcon(link.url)}
          </a>
        ))}
      </div>
    </div>
  );

  const gridStyle = blockTokenStyle(tokens);

  // Section headers split the page into grids of their own: tiles pack densely within a section but never
  // jump across a header, so each label stays above its own tiles.
  type Section = { header?: Extract<PublicBlock, { type: "header" }>; tiles: ReactNode[] };
  const sections: Section[] = [{ tiles: [] }];
  items.forEach((item, index) => {
    if (item.kind === "block" && item.block.type === "header") sections.push({ header: item.block, tiles: [] });
    else sections[sections.length - 1]!.tiles.push(tiles[index]);
  });

  const sectionHeader = (header: Section["header"]) =>
    header && (
      <div className={`fade-up ${desktop ? "mb-[-6px] mt-6" : "-mb-0.5 pt-4"}`} style={{ ...gridStyle, animationDelay: "180ms" }}>
        <SectionHeader block={header} align="left" />
      </div>
    );

  if (desktop) {
    return (
      <div className="mx-auto flex min-h-[var(--pp-vh,100dvh)] max-w-6xl flex-col px-10">
        <ProfileTopBar profile={profile} name={name} />

        <main className="flex flex-1 flex-col gap-4 pb-10 pt-4">
          {sections.map((section, index) => (
            <Fragment key={section.header?.id ?? "intro"}>
              {sectionHeader(section.header)}
              {(index === 0 || section.tiles.length > 0) && (
                <div className="grid auto-rows-[38px] grid-cols-4 content-start gap-4 [grid-auto-flow:row_dense]" style={gridStyle}>
                  {index === 0 && (
                    <>
                      {/* Profile */}
                      <section className="fade-up col-span-2 row-span-8 flex flex-col justify-between rounded-[28px] bg-(--pp-accent-soft) p-9">
                        <ProfileAvatar src={profile.avatar} name={name} sizeClass="h-24 w-24 text-3xl" gapClass="bg-(--pp-accent-soft)" />
                        <div className="min-w-0">
                          <h1 className="break-words text-5xl font-black tracking-[-0.03em] text-(--pp-heading)">{name}</h1>
                          {profile.username && <p className="mt-2 font-semibold text-(--pp-username-on-bg)">@{profile.username}</p>}
                          {profile.bio && <p className="mt-4 line-clamp-4 whitespace-pre-line text-lg leading-7 text-(--pp-text)">{profile.bio}</p>}
                        </div>
                      </section>
                      {isEmpty && <EmptyTile />}
                      {locationTile}
                    </>
                  )}
                  {section.tiles}
                </div>
              )}
            </Fragment>
          ))}
        </main>

        <ProfileFooter />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[var(--pp-vh,100dvh)] max-w-xl flex-col px-4">
      <ProfileTopBar profile={profile} name={name} />

      <main className="flex flex-1 flex-col gap-3 pb-10">
        {/* Profile tile */}
        <section className="fade-up relative overflow-hidden rounded-[var(--pp-card-radius,28px)] bg-(--pp-accent-soft) p-6">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(color-mix(in_srgb,var(--pp-accent)_25%,transparent)_1px,transparent_1px)] [background-size:14px_14px]"
          />
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border border-(--pp-accent)/20" />
          <div className="relative flex items-start justify-between gap-3">
            <ProfileAvatar src={profile.avatar} name={name} sizeClass="h-20 w-20 text-2xl" gapClass="bg-(--pp-accent-soft)" />
            {profile.username && (
              <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-(--pp-username-on-bg) shadow-sm backdrop-blur">@{profile.username}</span>
            )}
          </div>
          <h1 className="relative mt-4 break-words text-3xl font-black leading-[1.1] tracking-[-0.02em] text-(--pp-heading)">{name}</h1>
          {profile.bio && <p className="relative mt-2 whitespace-pre-line break-words leading-7 text-(--pp-text)">{profile.bio}</p>}
        </section>

        {sections.map((section, index) => (
          <Fragment key={section.header?.id ?? "intro"}>
            {sectionHeader(section.header)}
            {(index === 0 ? isEmpty || locationTile || socialsTile || section.tiles.length > 0 : section.tiles.length > 0) && (
              <div className="grid auto-rows-[32px] grid-cols-2 gap-3 [grid-auto-flow:row_dense]" style={gridStyle}>
                {index === 0 && (
                  <>
                    {isEmpty && <EmptyTile />}
                    {locationTile}
                    {socialsTile}
                  </>
                )}
                {section.tiles}
              </div>
            )}
          </Fragment>
        ))}
      </main>

      <ProfileFooter />
    </div>
  );
}
