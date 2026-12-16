import type { UserAppearance } from "../../domain/user/appearance.js";

export interface updateProfileOutput {
    id: string,
    firstName: string,
    lastName: string,
    email: string,
    username?: string,
    displayName?: string,
    bio?: string,
    avatar?: string,
    country?: string,
    state?: string,
    dateOfBirth?: Date,
    isPublic: boolean,
    appearance?: UserAppearance,
    createdAt: Date,
    updatedAt: Date
}