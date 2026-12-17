/** WCAG contrast helpers for picking readable text on a known color. */

/** Near-black with a warm tint: the dark text choice on light or accent surfaces. */
export const INK = "#14110F";
export const WHITE = "#ffffff";

/** WCAG AA for body text. */
export const AA = 4.5;

function channels(hex: string): [number, number, number] | null {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const value = match[1].length === 3 ? match[1].split("").map((c) => c + c).join("") : match[1];
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16)) as [number, number, number];
}

/** Relative luminance (0 black to 1 white); 1 for colors it can't read. */
export function luminance(hex: string): number {
  const rgb = channels(hex);
  if (!rgb) return 1;
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * White or near-black text for a surface: whichever passes 4.5:1. When both do, the stronger one;
 * when neither does (mid-tone colors), still the stronger one, which is the best available.
 */
export function inkOn(surface: string): string {
  return contrast(WHITE, surface) >= contrast(INK, surface) ? WHITE : INK;
}

/**
 * A colored text (such as the accent) for links on some surfaces: the color itself when it reaches 4.5:1 on
 * every one of them, otherwise null, meaning "use the text color, underlined".
 */
export function readableOn(color: string, surfaces: string[]): string | null {
  return surfaces.every((surface) => contrast(color, surface) >= AA) ? color : null;
}

function mixHex(a: string, b: string, amount: number): string {
  const x = channels(a);
  const y = channels(b);
  if (!x || !y) return a;
  return `#${x.map((c, i) => Math.round(c * (1 - amount) + y[i] * amount).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * The color itself when it reads at 4.5:1 on every background given; otherwise the nearest version that does,
 * moved toward white (on dark backgrounds) or near-black (on light ones) in small steps. Keeps the owner's hue.
 */
export function readableColor(color: string, backgrounds: string[]): string {
  if (!channels(color)) return color;
  const toward = backgrounds.every((bg) => luminance(bg) < 0.18) ? WHITE : INK;
  for (let step = 0; step <= 20; step++) {
    const candidate = mixHex(color, toward, step / 20);
    if (backgrounds.every((bg) => contrast(candidate, bg) >= AA)) return candidate;
  }
  return toward;
}

/** Mixes `amount` (0 to 1) of `b` into `a`; exported for themes that approximate a glow over a dark page. */
export { mixHex };
