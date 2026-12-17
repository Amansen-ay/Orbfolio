import type { BlockPlacement } from "@/shared/api/blocks";

type Placed = { placement?: BlockPlacement; afterLinkId?: string };

export type PageSegment<L, B> =
  | { kind: "links"; links: L[]; /** Index of the first link in the full rendered list. */ start: number }
  | { kind: "blocks"; blocks: B[] };

const RANK: Record<BlockPlacement, number> = { top: 0, afterLink: 1, bottom: 2 };

/**
 * Splits a page's links into runs with the blocks placed between them.
 *
 * `rendered` are the links this layout shows as buttons, in page order. `allLinks` are every link the
 * blocks may point at (icons and hidden links included), also in order. A block that follows a link
 * which isn't rendered moves up to the nearest rendered link before it, or to the top when there is none.
 * Blocks keep their own order inside one spot.
 */
export function pageSequence<L extends { id: string }, B extends Placed>(
  rendered: L[],
  allLinks: { id: string }[],
  blocks: B[]
): PageSegment<L, B>[] {
  const renderedIndex = new Map(rendered.map((link, index) => [link.id, index]));
  const allIds = allLinks.map((link) => link.id);

  // Slot n means "after the first n rendered links".
  function slotOf(block: B): number {
    if (block.placement === "top") return 0;
    if (block.placement !== "afterLink" || !block.afterLinkId) return rendered.length;
    const start = allIds.indexOf(block.afterLinkId);
    if (start === -1) return rendered.length;
    for (let i = start; i >= 0; i--) {
      const index = renderedIndex.get(allIds[i] ?? "");
      if (index !== undefined) return index + 1;
    }
    return 0;
  }

  const bySlot = new Map<number, B[]>();
  blocks
    .map((block, order) => ({ block, order, slot: slotOf(block), rank: RANK[block.placement ?? "bottom"] ?? 2 }))
    .sort((a, b) => a.slot - b.slot || a.rank - b.rank || a.order - b.order)
    .forEach(({ block, slot }) => bySlot.set(slot, [...(bySlot.get(slot) ?? []), block]));

  const segments: PageSegment<L, B>[] = [];
  for (let slot = 0; slot <= rendered.length; slot++) {
    const here = bySlot.get(slot);
    if (here) segments.push({ kind: "blocks", blocks: here });

    const link = rendered[slot];
    if (!link) continue;
    const last = segments[segments.length - 1];
    if (last?.kind === "links") last.links.push(link);
    else segments.push({ kind: "links", links: [link], start: slot });
  }
  return segments;
}
