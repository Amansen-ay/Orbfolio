import type { AddLinkRepository } from '../../links/ports/addLinkRepository.js';
import type { PlacementInput } from '../../../domain/blocks/parseBlock.js';
import { AppError } from '../../errors/AppError.js';

/** A block can only follow one of the owner's own links. */
export async function checkAnchor(links: AddLinkRepository, userId: string, placement: PlacementInput): Promise<void> {
    if (placement.placement !== "afterLink") return;
    const link = await links.findLinkById(placement.afterLinkId);
    if (!link || link.userId !== userId) throw new AppError("That link doesn't exist anymore. Pick another one.", 400);
}
