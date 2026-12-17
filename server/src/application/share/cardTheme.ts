import type { UserAppearance } from '../../domain/user/appearance.js';
import type { CardTheme } from './ports/shareCardRenderer.js';

const DEFAULTS = { background: "#FFF9F3", accent: "#f97316", text: "#71717a" };

function hex(value: string | undefined, fallback: string): string {
    return value && /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.test(value) ? value : fallback;
}

function rgb(color: string): [number, number, number] {
    const full = color.length === 4 ? `#${[...color.slice(1)].map((c) => c + c).join("")}` : color;
    return [1, 3, 5].map((i) => Number.parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

/** `amount` (0 to 1) of `a` mixed into `b`. */
export function mixColors(a: string, b: string, amount: number): string {
    const x = rgb(a);
    const y = rgb(b);
    return `#${x.map((channel, i) => Math.round(channel * amount + y[i]! * (1 - amount)).toString(16).padStart(2, "0")).join("")}`;
}

export function isLight(color: string): boolean {
    const [r, g, b] = rgb(color).map((channel) => {
        const c = channel / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4;
}

/** The card in the colors of the owner's phone template, so a shared link looks like their page. */
export function cardTheme(appearance: UserAppearance | undefined): CardTheme {
    const background = hex(appearance?.colors?.background, DEFAULTS.background);
    const accent = hex(appearance?.colors?.accent, DEFAULTS.accent);
    const text = hex(appearance?.colors?.text, DEFAULTS.text);
    switch (appearance?.template) {
        case "dusk":
            return { background: "#0b0b0e", glow: accent, heading: "#ffffff", text: "#c4c4cc", accent };
        case "gradient":
            return { background: accent, backgroundEnd: mixColors(accent, "#ffffff", 0.45), heading: "#ffffff", text: "#ffffff", accent: "#ffffff" };
        case "backdrop":
        case "sunlit":
            return { background: "#141416", glow: accent, heading: "#ffffff", text: "#d4d4d8", accent };
        case "marble":
            return { background: "#f3f0fa", glow: "#c4b5fd", heading: "#1e1b2e", text: "#4a4560", accent };
        case "glass":
            return { background, glow: accent, heading: "#18181b", text: isLight(background) ? "#3f3f46" : "#e4e4e7", accent };
        default: {
            const light = isLight(background);
            return {
                background,
                heading: light ? "#18181b" : "#ffffff",
                text: light ? (isLight(text) ? "#52525b" : text) : "#d4d4d8",
                accent,
            };
        }
    }
}
