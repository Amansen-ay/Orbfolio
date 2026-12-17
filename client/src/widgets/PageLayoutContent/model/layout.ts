import type { Block, BlockArrangementInput } from "@/shared/api/blocks";
import { pageSequence } from "@/shared/config/pageSequence";
import type { ServerLink } from "@/widgets/MyLinksContent/model/linkList";

/** One row of the page, top to bottom. Links and blocks both move. */
export type LayoutItem = { key: string; kind: "link"; link: ServerLink } | { key: string; kind: "block"; block: Block };

const linkItem = (link: ServerLink): LayoutItem => ({ key: `link:${link.id}`, kind: "link", link });
const blockItem = (block: Block): LayoutItem => ({ key: `block:${block.id}`, kind: "block", block });

/** The saved page as one list: every link (hidden ones too) with each block where it was placed. */
export function buildLayout(links: ServerLink[], blocks: Block[]): LayoutItem[] {
  const ordered = [...blocks].sort((a, b) => a.order - b.order);
  return pageSequence(links, links, ordered).flatMap((segment) =>
    segment.kind === "links" ? segment.links.map(linkItem) : segment.blocks.map(blockItem)
  );
}

/**
 * Turns the list back into placements. A block above every link is "top", one under the last link is
 * "bottom" (so it stays last when new links are added), anything else follows the link just above it.
 */
export function toArrangement(items: LayoutItem[]): BlockArrangementInput[] {
  const lastLinkIndex = items.findLastIndex((item) => item.kind === "link");
  let previousLinkId: string | null = null;
  const result: BlockArrangementInput[] = [];

  items.forEach((item, index) => {
    if (item.kind === "link") {
      previousLinkId = item.link.id;
      return;
    }
    if (lastLinkIndex === -1 || index > lastLinkIndex) result.push({ id: item.block.id, placement: "bottom" });
    else if (previousLinkId === null) result.push({ id: item.block.id, placement: "top" });
    else result.push({ id: item.block.id, placement: "afterLink", afterLinkId: previousLinkId });
  });
  return result;
}

/** Same page order, ignoring everything but the arrangement. */
export function sameArrangement(a: LayoutItem[], b: LayoutItem[]) {
  return JSON.stringify(toArrangement(a)) === JSON.stringify(toArrangement(b));
}

/** Moves the item with `key` by one row up (-1) or down (+1). */
export function moveBy(items: LayoutItem[], key: string, step: -1 | 1): LayoutItem[] {
  const from = items.findIndex((item) => item.key === key);
  const to = from + step;
  if (from === -1 || to < 0 || to >= items.length) return items;
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved!);
  return next;
}

/** Moves `key` to where `overKey` is (drag and drop). */
export function moveTo(items: LayoutItem[], key: string, overKey: string): LayoutItem[] {
  const from = items.findIndex((item) => item.key === key);
  const to = items.findIndex((item) => item.key === overKey);
  if (from === -1 || to === -1 || from === to) return items;
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved!);
  return next;
}

/** Puts a block at the very top or the very bottom. */
export function moveToEdge(items: LayoutItem[], key: string, edge: "top" | "bottom"): LayoutItem[] {
  const item = items.find((entry) => entry.key === key);
  if (!item) return items;
  const rest = items.filter((entry) => entry.key !== key);
  return edge === "top" ? [item, ...rest] : [...rest, item];
}

/** Link ids in page order, for saving a new link order with the layout. */
export function linkOrder(items: LayoutItem[]): string[] {
  return items.flatMap((item) => (item.kind === "link" ? [item.link.id] : []));
}

/**
 * The list in a given key order (after a drag, before the server answers), filled with the latest
 * link and block data so a toggle made meanwhile still shows. Keys that no longer exist are dropped;
 * new items go at the end.
 */
export function inOrder(items: LayoutItem[], keys: string[] | null): LayoutItem[] {
  if (!keys) return items;
  const byKey = new Map(items.map((item) => [item.key, item]));
  const ordered = keys.flatMap((key) => {
    const item = byKey.get(key);
    return item ? [item] : [];
  });
  const placed = new Set(keys);
  return [...ordered, ...items.filter((item) => !placed.has(item.key))];
}

const isSection = (item: LayoutItem) => item.kind === "block" && item.block.type === "header";

/**
 * Which section each item sits in: a section holds everything after it up to the next section.
 * Items above the first section are in none. Returns item key → the section's key.
 */
export function sectionOf(items: LayoutItem[]): Map<string, string> {
  const owner = new Map<string, string>();
  let current: string | null = null;
  for (const item of items) {
    if (isSection(item)) current = item.key;
    else if (current) owner.set(item.key, current);
  }
  return owner;
}

/**
 * The page with exactly `chosen` under the section, in their page order.
 * - An existing section stays where it is; a new one goes after the run of items its first pick sits in
 *   (just before the next section), so items it didn't pick don't fall into it.
 * - Items taken out of the section move up, just above the first section, where they belong to none.
 */
export function placeInSection(items: LayoutItem[], section: LayoutItem, chosen: string[]): LayoutItem[] {
  const picks = new Set(chosen);
  const owner = sectionOf(items);
  const at = items.findIndex((item) => item.key === section.key);
  const picked = items.filter((item) => picks.has(item.key));
  const leaving = items.filter((item) => owner.get(item.key) === section.key && !picks.has(item.key));
  const leavingKeys = new Set(leaving.map((item) => item.key));
  const rest = items.filter((item) => item.key !== section.key && !picks.has(item.key) && !leavingKeys.has(item.key));

  let insertAt: number;
  if (at !== -1) {
    insertAt = rest.filter((item) => items.indexOf(item) < at).length;
  } else {
    const firstPick = picked.length ? items.indexOf(picked[0]) : items.length;
    const nextSection = rest.findIndex((item) => items.indexOf(item) > firstPick && isSection(item));
    insertAt = nextSection === -1 ? rest.length : nextSection;
  }
  const placed = [...rest.slice(0, insertAt), section, ...picked, ...rest.slice(insertAt)];
  if (leaving.length === 0) return placed;
  const firstSection = placed.findIndex(isSection);
  return [...placed.slice(0, firstSection), ...leaving, ...placed.slice(firstSection)];
}
