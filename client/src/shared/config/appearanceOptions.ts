import type { CSSProperties } from "react";

/**
 * Style settings from the Appearance > Customize page, saved with the appearance.
 * Every field is optional: missing means the template's own default.
 */
export type AppearanceOptions = {
  font?: "sans" | "serif" | "grotesk" | "rounded" | "mono";
  avatarShape?: "circle" | "rounded" | "square";
  buttonShape?: "sharp" | "rounded" | "pill";
  /** Orbfolio Special header. */
  headerStyle?: "gradient" | "solid" | "tint";
  /** Gradient Glow direction. */
  gradientAngle?: "vertical" | "diagonal";
  /** Frosted Glass blobs / Dusk glow. */
  effectStrength?: "subtle" | "medium" | "strong";
  showBio?: boolean;
  showLocation?: boolean;
  /** Older on/off switch for the icon row; off now means "rows". Superseded by socialLinks. */
  showSocials?: boolean;
  /** Social links as a row of icons, as normal rows like other links, or both. Missing: the template's default. */
  socialLinks?: SocialStyle;
  /** Bento: top link as a big featured tile. */
  featuredLink?: boolean;
  /** Editorial: 01, 02, ... before each link. */
  numbering?: boolean;
  /** Gradient Glow second color. */
  gradientEnd?: string;
  /** Split Showcase banner headline. */
  bannerText?: string;
  /** Backdrop / Sunlit page photo, Boutique cover. Missing means built-in art. */
  backgroundImage?: string;
};

export type SocialStyle = "icons" | "rows" | "both";

/**
 * How a page shows social links (GitHub, Instagram, ...): the owner's choice, else the older switch
 * (off meant rows), else the template's own default.
 */
export function socialStyle(options: AppearanceOptions | undefined, templateDefault: SocialStyle = "icons"): SocialStyle {
  if (options?.socialLinks) return options.socialLinks;
  return options?.showSocials === false ? "rows" : templateDefault;
}

/** Splits a page's links into the icon row and the links shown as rows, following socialStyle. */
export function splitSocials<L>(links: L[], isSocial: (link: L) => boolean, style: SocialStyle, maxIcons = 6): { icons: L[]; rows: L[] } {
  const icons = style === "rows" ? [] : links.filter(isSocial).slice(0, maxIcons);
  const rows = style === "icons" ? links.filter((link) => !icons.includes(link)) : links;
  return { icons, rows };
}

export const MAX_BANNER_TEXT_LENGTH = 60;

export const FONTS: { id: NonNullable<AppearanceOptions["font"]>; label: string; stack?: string }[] = [
  { id: "sans", label: "Modern" },
  { id: "serif", label: "Serif", stack: '"Playfair Display", Georgia, "Times New Roman", serif' },
  { id: "grotesk", label: "Grotesk", stack: '"Space Grotesk", system-ui, sans-serif' },
  { id: "rounded", label: "Rounded", stack: '"Nunito", ui-rounded, system-ui, sans-serif' },
  { id: "mono", label: "Mono", stack: '"JetBrains Mono", ui-monospace, "Cascadia Code", monospace' },
];

const BUTTON_RADIUS = {
  sharp: { button: "4px", card: "6px" },
  rounded: { button: "14px", card: "20px" },
  pill: { button: "9999px", card: "28px" },
} as const;

const AVATAR_RADIUS = { circle: "9999px", rounded: "28%", square: "10%" } as const;

/**
 * CSS variables for the options. Templates read them with a fallback to their own look, e.g.
 * rounded-[var(--pp-btn-radius,0.75rem)], so an option only changes things once it is set.
 */
export function optionStyleVars(options: AppearanceOptions | undefined): CSSProperties {
  const style: Record<string, string> = {};
  const font = FONTS.find((item) => item.id === options?.font);
  if (font?.stack) style.fontFamily = font.stack;
  if (options?.buttonShape) {
    style["--pp-btn-radius"] = BUTTON_RADIUS[options.buttonShape].button;
    style["--pp-card-radius"] = BUTTON_RADIUS[options.buttonShape].card;
  }
  if (options?.avatarShape) style["--pp-avatar-radius"] = AVATAR_RADIUS[options.avatarShape];
  return style as CSSProperties;
}

/** Effect strength as a number from 0.5 (subtle) to 1.5 (strong). */
export function effectScale(options: AppearanceOptions | undefined): number {
  return options?.effectStrength === "subtle" ? 0.5 : options?.effectStrength === "strong" ? 1.5 : 1;
}

/** Ready-made palettes: one click sets all four colors. */
export const THEME_PRESETS: {
  name: string;
  colors: { background: string; accent: string; username: string; text: string };
}[] = [
  { name: "Sunset", colors: { background: "#fff9f3", accent: "#f97316", username: "#ea580c", text: "#78716c" } },
  { name: "Ocean", colors: { background: "#f0f9ff", accent: "#0284c7", username: "#0369a1", text: "#64748b" } },
  { name: "Forest", colors: { background: "#f3faf5", accent: "#16a34a", username: "#15803d", text: "#6b7280" } },
  { name: "Berry", colors: { background: "#fdf2f8", accent: "#db2777", username: "#be185d", text: "#71717a" } },
  { name: "Lavender", colors: { background: "#f7f5ff", accent: "#7c3aed", username: "#6d28d9", text: "#6b7280" } },
  { name: "Sand", colors: { background: "#faf6ef", accent: "#b45309", username: "#92400e", text: "#78716c" } },
  { name: "Mono", colors: { background: "#ffffff", accent: "#18181b", username: "#18181b", text: "#71717a" } },
  { name: "Midnight", colors: { background: "#0f172a", accent: "#38bdf8", username: "#7dd3fc", text: "#94a3b8" } },
];
