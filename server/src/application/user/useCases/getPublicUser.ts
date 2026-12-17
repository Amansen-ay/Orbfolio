import { UserRepository } from '../ports/userRepository.js';
import type { AddLinkRepository } from '../../links/ports/addLinkRepository.js';
import type { PublicBlock, PublicUser } from '../publicUser.js';
import type { Block } from '../../../domain/blocks/block.js';
import type { Link } from '../../../domain/links/link.js';
import type { BlockRepository } from '../../blocks/ports/blockRepository.js';

export class PublicUserNotFoundError extends Error {
    constructor() {
        super("User not found");
        this.name = "PublicUserNotFoundError";
    }
}

export class PublicProfilePrivateError extends Error {
    constructor() {
        super("This profile is private");
        this.name = "PublicProfilePrivateError";
    }
}

/**
 * Visitors only get switched-on links, so a block that follows a hidden link is moved to
 * follow the nearest visible link above it (or to the top when there is none).
 */
function resolvePlacement(block: Block, links: Link[]): Pick<PublicBlock, "placement" | "afterLinkId"> {
    if (block.placement !== "afterLink" || !block.afterLinkId) return { placement: block.placement === "top" ? "top" : "bottom" };
    const index = links.findIndex((link) => link.id === block.afterLinkId);
    if (index === -1) return { placement: "bottom" };
    for (let i = index; i >= 0; i--) {
        const link = links[i];
        if (link?.isActive) return { placement: "afterLink", afterLinkId: link.id };
    }
    return { placement: "top" };
}

export class GetPublicUser {
    private userRepository: UserRepository;
    private linkRepository: AddLinkRepository;

    constructor(
        userRepository: UserRepository,
        linkRepository: AddLinkRepository,
        private blockRepository: BlockRepository
    ) {
        this.userRepository = userRepository;
        this.linkRepository = linkRepository;
    }

    async execute(username: string): Promise<PublicUser> {
        const user = await this.userRepository.findByUsername(username);
        if (!user) {
            throw new PublicUserNotFoundError();
        }

        // The owner switched their page to private: don't reveal any profile data.
        if (user.isPublic === false) {
            throw new PublicProfilePrivateError();
        }

        // Only links the user has switched on, in their chosen order (the repository sorts by order).
        const [links, blocks] = await Promise.all([
            this.linkRepository.findLinksByUserId(user.id),
            this.blockRepository.findByUserId(user.id),
        ]);

        return {
            firstName: user.firstName,
            lastName: user.lastName,
            username: user.username,
            displayName: user.displayName,
            bio: user.bio,
            avatar: user.avatar,
            country: user.country,
            state: user.state,
            appearance: user.appearance,
            links: links
                .filter((link) => link.isActive)
                .map((link) => ({
                    id: link.id,
                    title: link.title,
                    url: link.url,
                    layout: link.layout ?? "classic",
                    ...(link.thumbnail && { thumbnail: link.thumbnail }),
                    ...(link.size && { size: link.size }),
                    ...(link.highlight && { highlight: true }),
                })),
            blocks: blocks
                .filter((block) => block.isActive)
                .map((block) => ({
                    id: block.id,
                    type: block.type,
                    ...(block.title && { title: block.title }),
                    data: block.data,
                    ...resolvePlacement(block, links),
                    ...(block.size && { size: block.size }),
                    ...(block.layout && { layout: block.layout }),
                })),
        };
    }
}
