/**
 * Moves `activeId` to where `overId` is, within the rows shown, and returns the whole list
 * in its new order. Rows hidden by a search, filter or page keep their places.
 */
export function moveWithin<T extends { id: string }>(all: T[], shownIds: string[], activeId: string, overId: string): T[] {
  const from = shownIds.indexOf(activeId);
  const to = shownIds.indexOf(overId);
  if (from === -1 || to === -1) return all;

  const reordered = [...shownIds];
  reordered.splice(to, 0, ...reordered.splice(from, 1));

  const shown = new Set(shownIds);
  const byId = new Map(all.map((item) => [item.id, item]));
  let next = 0;
  return all.map((item) => (shown.has(item.id) ? byId.get(reordered[next++])! : item));
}
