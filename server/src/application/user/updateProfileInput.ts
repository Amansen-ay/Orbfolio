export interface UpdateProfileInput {
    userId: string;
    username?: string;
    displayName?: string;
    bio?: string;
    avatar?: string;
    country?: string;
    state?: string;
    dateOfBirth?: Date;
    isPublic?: boolean;
    /** Checked by the use case: comes straight from the request body. */
    appearance?: unknown;
}