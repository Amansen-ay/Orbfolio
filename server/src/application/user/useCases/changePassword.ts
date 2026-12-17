import type { UserRepository } from '../ports/userRepository.js';
import type { PasswordHasher } from '../ports/passwordHasher.js';
import { AppError } from '../../errors/AppError.js';
import { passwordProblem } from '../../../domain/user/passwordRules.js';

export interface ChangePasswordInput {
    userId: string;
    currentPassword: unknown;
    newPassword: unknown;
}

export class ChangePassword {
    constructor(
        private users: UserRepository,
        private hasher: PasswordHasher
    ) {}

    async execute(input: ChangePasswordInput): Promise<void> {
        if (typeof input.currentPassword !== "string" || !input.currentPassword) {
            throw new AppError("Enter your current password.", 400);
        }
        const problem = passwordProblem(input.newPassword);
        if (problem) throw new AppError(problem, 400);
        const newPassword = input.newPassword as string;

        const user = await this.users.findById(input.userId);
        if (!user) throw new AppError("User not found", 404);

        if (!(await this.hasher.compare(input.currentPassword, user.passwordHash))) {
            throw new AppError("Your current password is incorrect.", 400);
        }
        if (await this.hasher.compare(newPassword, user.passwordHash)) {
            throw new AppError("Your new password must be different from the current one.", 400);
        }

        user.passwordHash = await this.hasher.hash(newPassword);
        user.updatedAt = new Date();
        await this.users.update(user);
    }
}
