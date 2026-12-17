import { Link } from '../../../domain/links/link.js';
import { AddLinkRepository } from '../ports/addLinkRepository.js';
import { UpdateLinkInput } from '../updateLinkInput.js';
import { MAX_TITLE_LENGTH } from '../../../domain/links/linkConstants.js';
import { normalizeUrl } from '../../../domain/links/normalizeUrl.js';
import { LINK_LAYOUTS, type LinkLayout } from '../../../domain/links/link.js';
import { isStoredImage, parseSize } from '../../../domain/blocks/parseBlock.js';
import type { ImageStore } from '../../media/ports/imageStore.js';
import { resolveImage } from '../../media/resolveImage.js';

export class UpdateLink {
    private addLinkRepository: AddLinkRepository;

    constructor(
        addLinkRepository: AddLinkRepository,
        private images: ImageStore
    ) {
        this.addLinkRepository = addLinkRepository;
    }
    async execute(input: UpdateLinkInput): Promise<Link> {

        const link = await this.addLinkRepository.findLinkById(input.id);
        if (!link) {
            throw new Error("Link not found")
        }

        if (link.userId !== input.userId) {

            throw new Error("You are not authorized to update this link.")
        }

        if (input.title !== undefined) {

            if (input.title.trim().length === 0) {
                throw new Error("Title is required.");

            }

            if (input.title.length > MAX_TITLE_LENGTH) {

                throw new Error("Title must not exceed 50 characters.")
            }

            link.title = input.title.trim();

        }

        if (input.url !== undefined) {

            link.url = normalizeUrl(input.url);
        }

        if (input.isActive !== undefined) {

            link.isActive = input.isActive;

        }

        if (input.layout !== undefined) {
            if (!(LINK_LAYOUTS as readonly unknown[]).includes(input.layout)) {
                throw new Error("Layout must be classic or featured.");
            }
            link.layout = input.layout as LinkLayout;
        }

        if (input.thumbnail !== undefined) {
            const thumbnail = await resolveImage(input.thumbnail, this.images);
            if (thumbnail === null || thumbnail === "") {
                link.thumbnail = undefined;
            } else if (typeof thumbnail === "string" && isStoredImage(thumbnail)) {
                link.thumbnail = thumbnail;
            } else {
                throw new Error("That picture isn't valid. Pick another one.");
            }
        }

        if (input.size !== undefined) {
            const size = parseSize(input.size);
            if ("error" in size) throw new Error(size.error);
            link.size = size.value;
        }

        if (input.highlight !== undefined) {
            if (typeof input.highlight !== "boolean") throw new Error("Highlight must be on or off.");
            link.highlight = input.highlight || undefined;
        }

        link.updatedAt = new Date();

        const updatedLink = await this.addLinkRepository.updateLink(link);
        // Only one link pulses at a time: turning it on here turns it off everywhere else.
        if (link.highlight) await this.addLinkRepository.clearHighlight(link.userId, link.id);

        return updatedLink

    }
}