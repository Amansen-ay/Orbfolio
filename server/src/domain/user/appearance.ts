export const APPEARANCE_TEMPLATES = ["default", "special", "bento", "editorial", "soft", "gradient", "glass", "dusk", "backdrop", "sunlit", "boutique", "marble"] as const;
export type AppearanceTemplate = (typeof APPEARANCE_TEMPLATES)[number];

export const DESKTOP_TEMPLATES = ["classic", "split", "bento", "editorial", "soft", "gradient", "glass", "dusk", "backdrop", "sunlit", "boutique", "marble"] as const;
export type DesktopTemplate = (typeof DESKTOP_TEMPLATES)[number];

export interface AppearanceColors {
    background: string;
    accent: string;
    username: string;
    text: string;
}

const OPTION_CHOICES = {
    font: ["sans", "serif", "grotesk", "rounded", "mono"],
    avatarShape: ["circle", "rounded", "square"],
    buttonShape: ["sharp", "rounded", "pill"],
    headerStyle: ["gradient", "solid", "tint"],
    gradientAngle: ["vertical", "diagonal"],
    effectStrength: ["subtle", "medium", "strong"],
    // Social links: a row of icons, normal rows like other links, or both. Missing means the template's default.
    socialLinks: ["icons", "rows", "both"],
} as const;

const OPTION_FLAGS = ["showBio", "showLocation", "showSocials", "featuredLink", "numbering"] as const;

export const MAX_BANNER_TEXT_LENGTH = 60;

/**
 * Extra style settings from the Customize page. Every field is optional (missing means the
 * template's default). Some only matter for certain templates, e.g. bannerText for Split Showcase.
 */
export type AppearanceOptions = {
    [K in keyof typeof OPTION_CHOICES]?: (typeof OPTION_CHOICES)[K][number];
} & {
    [K in (typeof OPTION_FLAGS)[number]]?: boolean;
} & {
    /** Second gradient color for Gradient Glow. */
    gradientEnd?: string;
    /** Headline on the Split Showcase banner. */
    bannerText?: string;
    /** Photo for Backdrop and Sunlit (page background) and Boutique (cover). Missing means built-in art. */
    backgroundImage?: string;
};

/** How a user's public page looks. Missing (older accounts) means the default template and colors. */
export interface UserAppearance {
    /** Layout on phones. */
    template: AppearanceTemplate;
    /** Layout on computers. Missing (saved before desktop templates existed) means "classic". */
    desktopTemplate?: DesktopTemplate;
    /** Banner image (Split Showcase). Missing means the default Orbfolio banner. */
    banner?: string;
    colors: AppearanceColors;
    options?: AppearanceOptions;
}

/** Banners must be images uploaded through Orbfolio, never an arbitrary address. */
const BANNER_URL = /^https:\/\/res\.cloudinary\.com\/[^\s"'<>()]+$/;
const MAX_BANNER_URL_LENGTH = 500;

const COLOR_KEYS: (keyof AppearanceColors)[] = ["background", "accent", "username", "text"];
const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/**
 * Checks untrusted options and keeps only known fields with allowed values.
 * Returns the reason when a known field has a bad value.
 */
export function parseAppearanceOptions(value: unknown): { options: AppearanceOptions } | { error: string } {
    if (value === undefined || value === null) return { options: {} };
    if (typeof value !== "object" || Array.isArray(value)) {
        return { error: "Appearance options must be an object." };
    }
    const input = value as Record<string, unknown>;
    const clean: Record<string, unknown> = {};

    for (const [key, choices] of Object.entries(OPTION_CHOICES)) {
        const choice = input[key];
        if (choice === undefined) continue;
        if (typeof choice !== "string" || !(choices as readonly string[]).includes(choice)) {
            return { error: `Option "${key}" must be one of: ${choices.join(", ")}.` };
        }
        clean[key] = choice;
    }

    for (const key of OPTION_FLAGS) {
        const flag = input[key];
        if (flag === undefined) continue;
        if (typeof flag !== "boolean") {
            return { error: `Option "${key}" must be true or false.` };
        }
        clean[key] = flag;
    }

    if (input.gradientEnd !== undefined) {
        if (typeof input.gradientEnd !== "string" || !HEX_COLOR.test(input.gradientEnd)) {
            return { error: "The gradient end color must be a hex value like #f97316." };
        }
        clean.gradientEnd = input.gradientEnd.toLowerCase();
    }

    if (input.bannerText !== undefined) {
        if (typeof input.bannerText !== "string") {
            return { error: "The banner text must be text." };
        }
        // No control characters; React escapes everything else when showing it.
        const text = input.bannerText.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
        if (text.length > MAX_BANNER_TEXT_LENGTH) {
            return { error: `The banner text can be at most ${MAX_BANNER_TEXT_LENGTH} characters.` };
        }
        if (text) clean.bannerText = text;
    }

    if (input.backgroundImage !== undefined && input.backgroundImage !== null && input.backgroundImage !== "") {
        const url = input.backgroundImage;
        if (typeof url !== "string" || url.length > MAX_BANNER_URL_LENGTH || !BANNER_URL.test(url)) {
            return { error: "The background image must be an image uploaded to Orbfolio." };
        }
        clean.backgroundImage = url;
    }

    return { options: clean as AppearanceOptions };
}

/**
 * Checks untrusted input and returns a clean appearance, or the reason it is invalid.
 * Colors must be hex values such as #f97316, since they end up in page styles.
 */
export function parseAppearance(value: unknown): { appearance: UserAppearance } | { error: string } {
    if (typeof value !== "object" || value === null) {
        return { error: "Appearance must be an object." };
    }
    const { template, desktopTemplate, banner, colors, options } = value as {
        template?: unknown;
        desktopTemplate?: unknown;
        banner?: unknown;
        colors?: unknown;
        options?: unknown;
    };

    if (typeof template !== "string" || !APPEARANCE_TEMPLATES.includes(template as AppearanceTemplate)) {
        return { error: `Template must be one of: ${APPEARANCE_TEMPLATES.join(", ")}.` };
    }
    if (
        desktopTemplate !== undefined &&
        (typeof desktopTemplate !== "string" || !DESKTOP_TEMPLATES.includes(desktopTemplate as DesktopTemplate))
    ) {
        return { error: `Desktop template must be one of: ${DESKTOP_TEMPLATES.join(", ")}.` };
    }
    if (
        banner !== undefined &&
        banner !== null &&
        banner !== "" &&
        (typeof banner !== "string" || banner.length > MAX_BANNER_URL_LENGTH || !BANNER_URL.test(banner))
    ) {
        return { error: "Banner must be an image uploaded to Orbfolio." };
    }
    if (typeof colors !== "object" || colors === null) {
        return { error: "Appearance colors are required." };
    }

    const clean = {} as AppearanceColors;
    for (const key of COLOR_KEYS) {
        const color = (colors as Record<string, unknown>)[key];
        if (typeof color !== "string" || !HEX_COLOR.test(color)) {
            return { error: `The ${key} color must be a hex value like #f97316.` };
        }
        clean[key] = color.toLowerCase();
    }

    const parsedOptions = parseAppearanceOptions(options);
    if ("error" in parsedOptions) return parsedOptions;

    return {
        appearance: {
            template: template as AppearanceTemplate,
            ...(desktopTemplate !== undefined && { desktopTemplate: desktopTemplate as DesktopTemplate }),
            ...(typeof banner === "string" && banner !== "" && { banner }),
            colors: clean,
            ...(Object.keys(parsedOptions.options).length > 0 && { options: parsedOptions.options }),
        },
    };
}
