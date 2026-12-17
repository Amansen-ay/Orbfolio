/** Colors for the card, taken from the owner's template and colors. */
export interface CardTheme {
    /** Solid page color, or the first stop of a gradient. */
    background: string;
    /** Second gradient stop (Gradient Glow), when the page has one. */
    backgroundEnd?: string;
    /** A soft accent glow in a corner (Dusk, photo templates, Frosted Glass). */
    glow?: string;
    heading: string;
    text: string;
    accent: string;
}

/** Everything a share card shows. */
export interface ShareCard {
    name: string;
    username: string;
    /** First line of the bio, if any. */
    headline?: string;
    /** Profile photo (an Orbfolio upload) or none for initials. */
    avatarUrl?: string;
    theme: CardTheme;
}

/** Draws the 1200x630 picture shown when a page is shared on WhatsApp, Instagram, X... */
export interface ShareCardRenderer {
    render(card: ShareCard): Promise<Buffer>;
}
