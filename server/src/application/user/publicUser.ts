import type { UserAppearance } from "../../domain/user/appearance.js";

export interface PublicLink {
    id: string;
    title: string;
    url: string;
}

/**
 * What anyone (no login) can see on a user's public page.
 * Private fields like email and date of birth are deliberately left out.
 */
export interface PublicUser {
    firstName: string;
    lastName: string;
    username?: string;
    displayName?: string;
    bio?: string;
    avatar?: string;
    country?: string;
    state?: string;
    appearance?: UserAppearance;
    links: PublicLink[];
}
