import type { CSSProperties } from "react";
import { inkOn, mixHex, readableColor, readableOn } from "./contrast";

/**
 * Colors for a public profile page. The page only reads these through CSS variables (--pp-*),
 * so a future template or a user's saved Appearance settings just supply a different object.
 * background / accent / username / text match the Appearance page's color settings.
 */
export type ProfileTheme = {
  /** Page background. */
  background: string;
  /** Cards and panels. */
  surface: string;
  /** Lines and panel borders. */
  border: string;
  /** Name, link titles. */
  heading: string;
  /** Bio and secondary text. */
  text: string;
  /** Buttons, link highlights, icons. */
  accent: string;
  /** Light tint of the accent for hover backgrounds. */
  accentSoft: string;
  /** The @username. */
  username: string;
};

export const DEFAULT_PROFILE_THEME: ProfileTheme = {
  background: "#FFF9F3",
  surface: "#ffffff",
  border: "#e4e4e7", // zinc-200, same as the app's cards
  heading: "#18181b", // zinc-900
  text: "#71717a", // zinc-500, the Appearance page's default text color
  accent: "#f97316",
  accentSoft: "#FFF4EA",
  username: "#f97316",
};

/** Dark block surfaces (Dusk, Backdrop's frosted glass over a photo) for the "Read more" contrast check. */
const DARK_SURFACES = ["#1c1c22", "#3f3a36"];

export function profileThemeStyle(theme: ProfileTheme): CSSProperties {
  // Accent-colored text on blocks only where it reaches 4.5:1; otherwise blocks use their text color, underlined.
  const onLight = readableOn(theme.accent, ["#ffffff", theme.surface, theme.background]);
  const onDark = readableOn(theme.accent, DARK_SURFACES);
  return {
    // Text on anything filled with the accent: white or near-black, whichever passes 4.5:1.
    "--pp-on-accent": inkOn(theme.accent),
    // The @username in the owner's color when it reads on the page, else the heading color.
    // Checked on the page color and on it tinted by the accent (Frosted Glass blobs, Soft Pill's glow).
    "--pp-username-on-bg": readableColor(theme.username, [theme.background, mixHex(theme.background, theme.accent, 0.4)]),
    // Dusk: the @username over the accent glow at the top of its near-black page.
    "--pp-username-on-dark": readableColor(theme.username, ["#0b0b0e", mixHex("#0b0b0e", theme.accent, 0.4)]),
    "--pp-link-on-light": onLight ?? "currentColor",
    "--pp-link-on-light-line": onLight ? "none" : "underline",
    "--pp-link-on-dark": onDark ?? "currentColor",
    "--pp-link-on-dark-line": onDark ? "none" : "underline",
    "--pp-bg": theme.background,
    "--pp-surface": theme.surface,
    "--pp-border": theme.border,
    "--pp-heading": theme.heading,
    "--pp-text": theme.text,
    "--pp-accent": theme.accent,
    "--pp-accent-soft": theme.accentSoft,
    "--pp-username": theme.username,
  } as CSSProperties;
}

export type AppearanceColors = { background: string; accent: string; username: string; text: string };

const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function toRgb(hex: string): [number, number, number] {
  const value = hex.length === 4 ? hex.slice(1).split("").map((c) => c + c).join("") : hex.slice(1);
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16)) as [number, number, number];
}

/** Mixes `amount` (0 to 1) of `hex` into `base`. */
function mix(hex: string, base: string, amount: number): string {
  const a = toRgb(hex);
  const b = toRgb(base);
  return `#${a.map((channel, i) => Math.round(channel * amount + b[i] * (1 - amount)).toString(16).padStart(2, "0")).join("")}`;
}

/** True for light colors, where dark text reads best. */
function isLight(hex: string): boolean {
  const [r, g, b] = toRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4;
}

/**
 * Builds a full page theme from the four Appearance colors. Cards, borders and headings follow the
 * background, so a dark background still gets readable headings and visible cards.
 */
export function themeFromAppearance(colors: AppearanceColors): ProfileTheme {
  const valid = (Object.values(colors) as string[]).every((color) => HEX_COLOR.test(color));
  if (!valid) return DEFAULT_PROFILE_THEME;

  const light = isLight(colors.background);
  return {
    background: colors.background,
    surface: light ? mix(colors.background, "#ffffff", 0.35) : mix("#ffffff", colors.background, 0.06),
    border: light ? mix("#000000", colors.background, 0.1) : mix("#ffffff", colors.background, 0.14),
    heading: light ? "#18181b" : "#fafafa",
    text: colors.text,
    accent: colors.accent,
    accentSoft: mix(colors.accent, colors.background, light ? 0.1 : 0.18),
    username: colors.username,
  };
}
