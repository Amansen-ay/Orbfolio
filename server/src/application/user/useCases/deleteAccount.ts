import type { UserRepository } from '../ports/userRepository.js';
import type { PasswordHasher } from '../ports/passwordHasher.js';
import type { AddLinkRepository } from '../../links/ports/addLinkRepository.js';
import type { AnalyticsRepository } from '../../analytics/ports/analyticsRepository.js';
import type { BlockRepository } from '../../blocks/ports/blockRepository.js';
import { AppError } from '../../errors/AppError.js';

export interface DeleteAccountInput {
    userId: string;
    password: unknown;
}

/** Deletes the account with its links, blocks and page stats, after checking the password. */
export class DeleteAccount {
    constructor(
        private users: UserRepository,
        private links: AddLinkRepository,
        private analytics: AnalyticsRepository,
        private hasher: PasswordHasher,
        private blocks: BlockRepository
    ) {}

    async execute(input: DeleteAccountInput): Promise<void> {
        if (typeof input.password !== "string" || !input.password) {
            throw new AppError("Enter your password to delete your account.", 400);
        }

        const user = await this.users.findById(input.userId);
        if (!user) throw new AppError("User not found", 404);

        if (!(await this.hasher.compare(input.password, user.passwordHash))) {
            throw new AppError("That password is incorrect.", 400);
        }

        // The account goes last: if a step fails, the user can sign in and try again.
        await this.links.deleteByUserId(user.id);
        await this.blocks.deleteByUserId(user.id);
        await this.analytics.deleteByOwner(user.id);
        await this.users.delete(user.id);
    }
}
