import type { PublicBlock } from "@/shared/api/blocks";
import type { PublicLink } from "@/shared/api/publicProfile";
import { pageSequence } from "@/shared/config/pageSequence";

/** One thing on the page, top to bottom. `index` counts links (for numbering and animation delays). */
export type PageItem<L extends PublicLink = PublicLink> =
  | { kind: "link"; link: L; index: number }
  | { kind: "block"; block: PublicBlock };

/**
 * The page as one ordered list: links in their order with each block where the owner placed it.
 * `links` are the links this template shows as buttons; `allLinks` are every link a block may follow.
 */
export function pageItems<L extends PublicLink>(links: L[], allLinks: { id: string }[], blocks: PublicBlock[]): PageItem<L>[] {
  return pageSequence(links, allLinks, blocks).flatMap((segment): PageItem<L>[] =>
    segment.kind === "links"
      ? segment.links.map((link, i) => ({ kind: "link", link, index: segment.start + i }))
      : segment.blocks.map((block) => ({ kind: "block", block }))
  );
}

export function isFeatured(link: PublicLink) {
  return link.layout === "featured";
}

/** Video, audio and image blocks are compact rows unless the owner made them featured. */
export function isFeaturedBlock(block: PublicBlock) {
  return block.layout === "featured";
}

/** Consecutive classic links grouped into one run, so a template can lay them out together (lists, 2-column grids). */
export type FlowGroup<L extends PublicLink> =
  | { kind: "links"; links: L[]; start: number }
  | { kind: "featured"; link: L; index: number }
  | { kind: "block"; block: PublicBlock };

export function flowGroups<L extends PublicLink>(items: PageItem<L>[]): FlowGroup<L>[] {
  const groups: FlowGroup<L>[] = [];
  for (const item of items) {
    if (item.kind === "block") {
      groups.push({ kind: "block", block: item.block });
    } else if (isFeatured(item.link)) {
      groups.push({ kind: "featured", link: item.link, index: item.index });
    } else {
      const last = groups[groups.length - 1];
      if (last?.kind === "links") last.links.push(item.link);
      else groups.push({ kind: "links", links: [item.link], start: item.index });
    }
  }
  return groups;
}
