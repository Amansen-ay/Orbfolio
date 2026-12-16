import { UserRepository } from '../ports/userRepository.js';
import type { AddLinkRepository } from '../../links/ports/addLinkRepository.js';
import type { PublicUser } from '../publicUser.js';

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

export class GetPublicUser {
    private userRepository: UserRepository;
    private linkRepository: AddLinkRepository;

    constructor(
        userRepository: UserRepository,
        linkRepository: AddLinkRepository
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
        const links = await this.linkRepository.findLinksByUserId(user.id);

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
                .map((link) => ({ id: link.id, title: link.title, url: link.url })),
        };
    }
}
