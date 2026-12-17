import { AddLinkRepository } from '../ports/addLinkRepository.js';
import { DeleteLinkInput } from '../deleteLinkInput.js';
import type { BlockRepository } from '../../blocks/ports/blockRepository.js';

export class DeleteLink {
    private addLinkrepository: AddLinkRepository;
    constructor(
        addLinkrepository: AddLinkRepository,
        private blockRepository: BlockRepository
    ) {
        this.addLinkrepository = addLinkrepository
    }
    async execute(input: DeleteLinkInput): Promise<void> {
        const link = await this.addLinkrepository.findLinkById(input.id)
        if (!link) {
            throw new Error("Link not found.")
        }

        if (input.userId !== link.userId) {
            throw new Error("You are not authorized to delete this link.")
        }

        // Blocks placed after this link keep roughly the same spot: after the link before it.
        const links = await this.addLinkrepository.findLinksByUserId(link.userId);
        const index = links.findIndex((item) => item.id === link.id);
        const previous = index > 0 ? (links[index - 1]?.id ?? null) : null;
        await this.blockRepository.reanchor(link.userId, link.id, previous);

        await this.addLinkrepository.deleteLink(input.id);
    }
}