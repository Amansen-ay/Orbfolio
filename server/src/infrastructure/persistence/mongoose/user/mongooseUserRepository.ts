import type { UserRepository } from '../../../../application/user/ports/userRepository.js';
import type { User } from "../../../../domain/user/user.js";
import { UserModel } from './userModel.js';
import { parseAppearanceOptions, type UserAppearance } from '../../../../domain/user/appearance.js';

/** Copies a stored appearance into a plain object (Mongoose subdocuments carry extra internals). */
function toAppearance(value: UserAppearance | null | undefined): UserAppearance | undefined {
    if (!value?.template || !value.colors) return undefined;
    const { background, accent, username, text } = value.colors;
    const parsed = parseAppearanceOptions(value.options);
    const options = "options" in parsed ? parsed.options : {};
    return {
        template: value.template,
        ...(value.desktopTemplate && { desktopTemplate: value.desktopTemplate }),
        ...(value.banner && { banner: value.banner }),
        colors: { background, accent, username, text },
        ...(Object.keys(options).length > 0 && { options }),
    };
}


export default class MongooseUserRepository implements UserRepository {
    async findByEmail(email: string): Promise<User | null> {
        const existingUser = await UserModel.findOne({ email })
        if (existingUser) {
            return {
                id: existingUser.id,
                firstName: existingUser.firstName,
                lastName: existingUser.lastName,
                email: existingUser.email,
                passwordHash: existingUser.passwordHash,
                username: existingUser.username,
                displayName: existingUser.displayName,
                bio: existingUser.bio,
                avatar: existingUser.avatar,
                country: existingUser.country,
                state: existingUser.state,
                dateOfBirth: existingUser.dateOfBirth,
                isPublic: existingUser.isPublic,
                appearance: toAppearance(existingUser.appearance),
                createdAt: existingUser.createdAt,
                updatedAt: existingUser.updatedAt
            }
        }
        return null

    }
    async save(user: User): Promise<User> {
        const savedUser = await UserModel.create(user);
        return {
            id: savedUser.id,
            firstName: savedUser.firstName,
            lastName: savedUser.lastName,
            email: savedUser.email,
            passwordHash: savedUser.passwordHash,
            username: savedUser.username,
            displayName: savedUser.displayName,
            bio: savedUser.bio,
            avatar: savedUser.avatar,
            country: savedUser.country,
            state: savedUser.state,
            dateOfBirth: savedUser.dateOfBirth,
            isPublic: savedUser.isPublic,
            appearance: toAppearance(savedUser.appearance),
            createdAt: savedUser.createdAt,
            updatedAt: savedUser.updatedAt
        }
    }
    async findById(id: string): Promise<User | null> {
        const user = await UserModel.findOne({id});

        if (!user) {
            return null;
        }

        return {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            passwordHash: user.passwordHash,
            username: user.username,
            displayName: user.displayName,
            bio: user.bio,
            avatar: user.avatar,
            country: user.country,
            state: user.state,
            dateOfBirth: user.dateOfBirth,
            isPublic: user.isPublic,
            appearance: toAppearance(user.appearance),
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };
    }
    async update(user: User): Promise<User> {

        const updatedUser = await UserModel.findOneAndUpdate({id:user.id}, user, { new: true });
        if (!updatedUser) {
            throw new Error("user not found")
        }
        return {
            id: updatedUser.id,
            firstName: updatedUser.firstName,
            lastName: updatedUser.lastName,
            email: updatedUser.email,
            passwordHash: updatedUser.passwordHash,
            username: updatedUser.username,
            displayName: updatedUser.displayName,
            bio: updatedUser.bio,
            avatar: updatedUser.avatar,
            country: updatedUser.country,
            state: updatedUser.state,
            dateOfBirth: updatedUser.dateOfBirth,
            isPublic: updatedUser.isPublic,
            appearance: toAppearance(updatedUser.appearance),
            createdAt: updatedUser.createdAt,
            updatedAt: updatedUser.updatedAt,
        };

    }
    async delete(id: string): Promise<void> {
        await UserModel.deleteOne({ id });
    }
    async findByUsername(username: string): Promise<User | null> {
        const user = await UserModel.findOne({ username });

        if (!user) {
            return null
        }

        return {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            passwordHash: user.passwordHash,
            username: user.username,
            displayName: user.displayName,
            bio: user.bio,
            avatar: user.avatar,
            country: user.country,
            state: user.state,
            dateOfBirth: user.dateOfBirth,
            isPublic: user.isPublic,
            appearance: toAppearance(user.appearance),
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        }
    }
}