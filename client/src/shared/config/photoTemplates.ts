import type { CSSProperties } from "react";
import { effectScale, type AppearanceOptions } from "./appearanceOptions";

/**
 * Photo-style templates: Backdrop and Sunlit (a photo behind the whole page), Boutique (a cover
 * photo on top) and Marble (marbled color). Shared by the Appearance previews and the public page,
 * so colors may be hex values or CSS variables such as var(--pp-accent).
 */
export type PhotoVariant = "backdrop" | "sunlit" | "boutique" | "marble";

export const PHOTO_VARIANTS: readonly PhotoVariant[] = ["backdrop", "sunlit", "boutique", "marble"];

export function isPhotoVariant(template: string): template is PhotoVariant {
  return (PHOTO_VARIANTS as readonly string[]).includes(template);
}

/** White text over the background (Backdrop, Sunlit) or dark text (Boutique, Marble). */
export function hasLightText(variant: PhotoVariant) {
  return variant === "backdrop" || variant === "sunlit";
}

/** Dark text for Marble, which sits on pale marble. */
export const MARBLE_INK = "#1e1b2e";

function svgUrl(svg: string) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Smooth desert dunes in sandstone grays with a warm dune at the bottom. */
const DUNES = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 800' preserveAspectRatio='none'>
<defs>
<linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#8d847d'/><stop offset='1' stop-color='#5f5852'/></linearGradient>
<linearGradient id='a' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#9a918a'/><stop offset='1' stop-color='#544d48'/></linearGradient>
<linearGradient id='b' x1='1' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#7d746e'/><stop offset='1' stop-color='#3f3935'/></linearGradient>
<linearGradient id='c' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#6a625c'/><stop offset='1' stop-color='#2f2a27'/></linearGradient>
<linearGradient id='d' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#d39b6c'/><stop offset='1' stop-color='#8a5a3a'/></linearGradient>
<filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='4'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.08 0'/></filter>
</defs>
<rect width='400' height='800' fill='url(#s)'/>
<path d='M0 170 C90 120 200 250 400 150 L400 800 L0 800Z' fill='url(#a)'/>
<path d='M0 170 C90 120 200 250 400 150' stroke='#ffffff' stroke-opacity='0.12' stroke-width='3' fill='none'/>
<path d='M0 360 C120 270 250 430 400 320 L400 800 L0 800Z' fill='url(#b)'/>
<path d='M0 360 C120 270 250 430 400 320' stroke='#ffffff' stroke-opacity='0.1' stroke-width='3' fill='none'/>
<path d='M0 530 C140 460 260 600 400 500 L400 800 L0 800Z' fill='url(#c)'/>
<path d='M0 700 C110 640 240 720 400 610 L400 800 L0 800Z' fill='url(#d)'/>
<path d='M0 700 C110 640 240 720 400 610' stroke='#ffffff' stroke-opacity='0.18' stroke-width='3' fill='none'/>
<rect width='400' height='800' filter='url(#g)'/>
</svg>`);

/** Bright pool water fading into warm sand. */
const SHORE = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 800' preserveAspectRatio='none'>
<defs>
<linearGradient id='w' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#0e7490'/><stop offset='0.45' stop-color='#38bdf8'/><stop offset='0.62' stop-color='#a5f3fc'/><stop offset='0.7' stop-color='#fde9c4'/><stop offset='1' stop-color='#e9c89a'/></linearGradient>
<filter id='r'><feTurbulence type='fractalNoise' baseFrequency='0.012 0.05' numOctaves='3' seed='9'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.9 -0.35'/></filter>
</defs>
<rect width='400' height='800' fill='url(#w)'/>
<rect width='400' height='520' filter='url(#r)'/>
</svg>`);

/** Fluid marble: bands of pastel color pushed around by noise. Stronger effect, wilder swirls. */
function marble(scale: number) {
  return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 800' preserveAspectRatio='xMidYMid slice'>
<defs>
<linearGradient id='m' x1='0' y1='0' x2='0.22' y2='0.3' spreadMethod='reflect'>
<stop offset='0' stop-color='#f9a8d4'/><stop offset='0.2' stop-color='#fdf2f8'/><stop offset='0.42' stop-color='#c4b5fd'/>
<stop offset='0.6' stop-color='#ffffff'/><stop offset='0.8' stop-color='#93c5fd'/><stop offset='1' stop-color='#e9d5ff'/>
</linearGradient>
<filter id='f' x='-30%' y='-30%' width='160%' height='160%'>
<feTurbulence type='fractalNoise' baseFrequency='0.0032' numOctaves='4' seed='11'/>
<feDisplacementMap in='SourceGraphic' scale='${scale}' xChannelSelector='R' yChannelSelector='G'/>
<feGaussianBlur stdDeviation='1.2'/>
</filter>
</defs>
<rect x='-300' y='-300' width='1400' height='1400' fill='url(#m)' filter='url(#f)'/>
</svg>`);
}

/** Boutique's cover until a photo is uploaded: soft studio light. */
function studio(accent: string) {
  return [
    `radial-gradient(circle at 25% 30%, #ffffff, transparent 40%)`,
    `radial-gradient(circle at 80% 70%, color-mix(in srgb, ${accent} 30%, #f5ebe0), transparent 55%)`,
    `linear-gradient(135deg, #e7d8c9, color-mix(in srgb, ${accent} 20%, #d6ccc2))`,
  ].join(", ");
}

/** The page (or Boutique cover) background: the owner's photo, or built-in art. */
export function photoBackground(variant: PhotoVariant, accent: string, options: AppearanceOptions = {}): CSSProperties {
  if (variant !== "marble" && options.backgroundImage) {
    return { backgroundImage: `url("${options.backgroundImage}")`, backgroundSize: "cover", backgroundPosition: "center" };
  }
  switch (variant) {
    case "backdrop":
      return { background: `${DUNES} center / cover no-repeat` };
    case "sunlit":
      return { background: `${SHORE} center / cover no-repeat` };
    case "boutique":
      return { background: studio(accent) };
    case "marble": {
      const strength = effectScale(options);
      // A light wash of the accent color so marble follows the theme.
      const tint = `radial-gradient(circle at 85% 15%, color-mix(in srgb, ${accent} 22%, transparent), transparent 50%)`;
      return { background: `${tint}, ${marble(Math.round(240 * strength))} center / cover no-repeat, #f5f3ff` };
    }
  }
}

/** Dark layer over a photo so white text stays readable. Stronger with the effect setting. */
export function photoShade(variant: PhotoVariant, options: AppearanceOptions = {}): string {
  const strength = effectScale(options);
  // Built-in art is already tuned for white text; uploaded photos need more help.
  const base = options.backgroundImage ? 1 : 0.45;
  const a = (value: number) => Math.min(0.85, value * strength * base).toFixed(2);
  if (variant === "backdrop") return `linear-gradient(180deg, rgba(0,0,0,${a(0.3)}), rgba(0,0,0,${a(0.5)}))`;
  if (variant === "sunlit") return `linear-gradient(180deg, rgba(0,0,0,${a(0.25)}), rgba(0,0,0,${a(0.05)}) 50%, rgba(0,0,0,${a(0.2)}))`;
  return "none";
}

/** Text shadow that keeps white text readable over a busy photo. */
export const PHOTO_TEXT_SHADOW = "0 1px 10px rgba(0,0,0,0.35)";

/**
 * Each template's link button, the same surface its blocks use (see TEMPLATE_BLOCKS).
 * Backdrop gets a beige card with dark text, Sunlit frosted dark glass with white text, Boutique a light accent tint and Marble white glass, both with dark text.
 * `index` is unused now that no template alternates button colors; kept so callers stay the same.
 */
export function photoButton(variant: PhotoVariant, _index: number, accent: string): { style: CSSProperties; radius: string } {
  switch (variant) {
    case "backdrop":
      return {
        style: {
          backgroundColor: "rgba(239,228,210,0.96)",
          color: "#14110F",
          border: "1px solid rgba(255,255,255,0.6)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        },
        radius: "0.75rem",
      };
    case "sunlit":
      return {
        style: {
          backgroundColor: "rgba(16,16,16,0.72)",
          color: "#ffffff",
          border: "1px solid rgba(255,255,255,0.14)",
          backdropFilter: "blur(14px)",
        },
        radius: "1.25rem",
      };
    case "marble":
      return {
        style: {
          backgroundColor: "rgba(255,255,255,0.7)",
          color: MARBLE_INK,
          border: "1px solid rgba(255,255,255,0.9)",
          boxShadow: "0 6px 20px rgba(76,29,149,0.08)",
          backdropFilter: "blur(10px)",
        },
        radius: "0.75rem",
      };
    default:
      return { style: { backgroundColor: `color-mix(in srgb, ${accent} 14%, #f6f5f4)`, color: "#14110F" }, radius: "1.25rem" };
  }
}
