import type { CSSProperties, ReactNode } from "react";
import type { PublicBlock } from "@/shared/api/blocks";
import type { PublicLink } from "@/shared/api/publicProfile";
import { blockTokenStyle, templateBlocks } from "@/shared/config/templateBlocks";
import { BASE_COMPONENTS, renderBlock, type BlockComponents, type BlockContext } from "./blockKit";
import { flowGroups, pageItems, type FlowGroup } from "./pageItems";
import { SectionCarousel } from "./SectionCarousel";
import { AudioCard, ImageCard, LinkCard, NoteCard, VideoCardSmall } from "./SectionCards";

/** One item of a side-by-side section as a card. Featured or compact doesn't matter there: every card is alike. */
function sectionCards<L extends PublicLink>(groups: FlowGroup<L>[], linkIcon?: (url: string) => ReactNode): { key: string; node: ReactNode }[] {
  return groups.flatMap((group) => {
    if (group.kind === "links") return group.links.map((link) => ({ key: link.id, node: <LinkCard link={link} icon={linkIcon?.(link.url)} /> }));
    if (group.kind === "featured") return [{ key: group.link.id, node: <LinkCard link={group.link} icon={linkIcon?.(group.link.url)} /> }];
    const { block } = group;
    switch (block.type) {
      case "video":
        return [{ key: block.id, node: <VideoCardSmall block={block} /> }];
      case "music":
        return [{ key: block.id, node: <AudioCard block={block} /> }];
      case "gallery":
        return [{ key: block.id, node: <ImageCard block={block} /> }];
      case "text":
        return [{ key: block.id, node: <NoteCard block={block} /> }];
      default:
        return [];
    }
  });
}

type PageFlowProps<L extends PublicLink> = {
  /** Template id: picks the tokens (see shared/config/templateBlocks.ts). */
  template: string;
  /** Links this template shows as buttons, in page order. */
  links: L[];
  /** Every link a block may follow (defaults to `links`), so blocks after icon-row links still find a spot. */
  allLinks?: { id: string }[];
  blocks: PublicBlock[];
  /** Draws a run of classic links in the template's own button style; `start` is the first link's index. */
  renderLinks: (links: L[], start: number) => ReactNode;
  components?: Partial<BlockComponents>;
  linkIcon?: (url: string) => ReactNode;
  /** Shown when there are no links and no blocks. */
  empty?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

/**
 * The page body for every non-grid template: one ordered list of links and blocks. Links keep the template's
 * button; every block type is drawn by the template's component or the shared one, styled by its tokens.
 * All items share the column width and one gap, with extra room above section headers.
 */
export function PageFlow<L extends PublicLink>({
  template,
  links,
  allLinks,
  blocks,
  renderLinks,
  components,
  linkIcon,
  empty = null,
  className = "",
  style,
}: PageFlowProps<L>) {
  if (links.length === 0 && blocks.length === 0) return <>{empty}</>;
  const { tokens } = templateBlocks(template);
  const kit = { ...BASE_COMPONENTS, ...components };
  const ctx: BlockContext = { tokens, linkIcon };
  // Section headers are numbered in page order (Editorial shows "Section · 02").
  const groups = flowGroups(pageItems(links, allLinks ?? links, blocks));
  const headerNumbers = new Map<string, number>();
  groups
    .filter((group): group is Extract<FlowGroup<L>, { kind: "block" }> => group.kind === "block" && group.block.type === "header")
    .forEach((group, index) => headerNumbers.set(group.block.id, index + 1));

  /** The groups after a side-by-side section, up to the next section. */
  const carouselMembers = (at: number) => {
    const members: number[] = [];
    for (let i = at + 1; i < groups.length; i++) {
      const next = groups[i];
      if (next.kind === "block" && next.block.type === "header") break;
      members.push(i);
    }
    return members;
  };
  const inCarousel = new Set(
    groups.flatMap((group, at) =>
      group.kind === "block" && group.block.type === "header" && group.block.data.arrange === "carousel" ? carouselMembers(at) : []
    )
  );

  return (
    <div className={`pb-flow w-full ${className}`} style={{ ...blockTokenStyle(tokens), ...style }}>
      {groups.map((group, at) => {
        // Inside a side-by-side section: drawn as cards by the section itself.
        if (inCarousel.has(at)) return null;
        if (group.kind === "block" && group.block.type === "header" && group.block.data.arrange === "carousel") {
          const members = carouselMembers(at);
          return (
            <SectionCarousel
              key={group.block.id}
              name={group.block.data.text}
              label={kit.header({ block: group.block, number: headerNumbers.get(group.block.id) ?? 1, ...ctx })}
              cards={sectionCards(members.map((i) => groups[i]), linkIcon)}
            />
          );
        }
        if (group.kind === "links") return <div key={`links-${group.start}`}>{renderLinks(group.links, group.start)}</div>;
        if (group.kind === "featured") {
          return (
            <div key={`featured-${group.link.id}`} className="fade-up" style={{ animationDelay: `${120 + group.index * 50}ms` }}>
              {kit.featured({ link: group.link, index: group.index, ...ctx })}
            </div>
          );
        }
        const { block } = group;
        const isHeader = block.type === "header";
        return (
          <div key={block.id} className={`fade-up ${isHeader ? "pb-header-item" : ""}`} style={{ animationDelay: "180ms" }}>
            {renderBlock(block, kit, ctx, headerNumbers.get(block.id) ?? 1)}
          </div>
        );
      })}
    </div>
  );
}

