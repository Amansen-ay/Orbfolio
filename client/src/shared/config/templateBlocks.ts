import type { CSSProperties } from "react";
import type { BlockType, TileSize } from "@/shared/api/blocks";

/** Every template id, phone and computer. Bento and Editorial use the same id on both devices. */
export type TemplateId =
  | "default"
  | "classic"
  | "special"
  | "split"
  | "bento"
  | "editorial"
  | "soft"
  | "gradient"
  | "glass"
  | "dusk"
  | "backdrop"
  | "sunlit"
  | "boutique"
  | "marble";

/** How a template lays out the page. Blocks follow the family's rules (see PageFlow and the Bento grid). */
export type LayoutFamily = "centered" | "split" | "grid" | "magazine";

/**
 * The one surface every block on a page sits on: link buttons, compact video/audio/photo rows, text blocks and
 * featured cards. Only featured cards add something (a picture, or the accent color). Values are CSS, often the
 * page's own --pp-* variables.
 */
export type Surface = {
  background: string;
  /** Border color (always 1px). */
  border: string;
  shadow: string;
  /** Backdrop blur behind the surface, e.g. "14px" for frosted glass. */
  blur: string;
  /** Corners, capped at 20px so pill-shaped buttons don't make pill-shaped cards. */
  radius: string;
  /** Text: chosen to pass 4.5:1 on the background. */
  text: string;
  /** Secondary text (domains, "YouTube · 12:48"): the text color at reduced strength, still 4.5:1. */
  muted: string;
  /** Light or dark surface: picks the accent-or-underline rule for "Read more" (see profileThemeStyle). */
  tone: "light" | "dark";
};

/**
 * The look of blocks in one template, applied as --pb-* variables so the shared block components never hardcode
 * a color or a radius.
 */
export type BlockTokens = {
  surface: Surface;
  /** Space between a card edge and its photo or player. */
  inset: string;
  /** Header labels and other text that sits on the page itself. */
  pageHeading: string;
  pageText: string;
  /** Section header labels: quieter than body text, still 4.5:1 on the page. */
  label: string;
  /** Grid tiles put text blocks on the surface. Every other template does too; Editorial's surface is bare. */
  textOnSurface: boolean;
  align: "center" | "left";
  /** One gap between every item, and the room above a section header. */
  gap: string;
  headerSpace: string;
  headingFont?: string;
  /** Shadow behind text on photo backgrounds, cleared on surfaces. */
  pageTextShadow?: string;
};

export type TemplateBlockConfig = {
  id: TemplateId;
  name: string;
  family: LayoutFamily;
  tokens: BlockTokens;
};

/** Text at reduced strength: about 70% of the text color over the surface, which keeps 4.5:1 on light and dark. */
const softer = (text: string) => `color-mix(in srgb, ${text} 72%, transparent)`;

/** Radius from the owner's button shape, capped at 20px. */
const radius = (fallback: string) => `min(var(--pp-btn-radius, ${fallback}), 20px)`;

/** A light card on a light page: the base most templates start from. */
const CARD_SURFACE: Surface = {
  background: "var(--pp-surface)",
  border: "var(--pp-border)",
  shadow: "0 1px 2px rgba(15, 23, 42, 0.06)",
  blur: "0px",
  radius: radius("1rem"),
  text: "var(--pp-heading)",
  muted: softer("var(--pp-heading)"),
  tone: "light",
};

/** Main text on light pages: mostly the heading color, tinted by the owner's text color. Well above 4.5:1. */
const MAIN_TEXT = "color-mix(in srgb, var(--pp-heading) 82%, var(--pp-text))";

const CARD: BlockTokens = {
  surface: CARD_SURFACE,
  inset: "0.75rem",
  pageHeading: "var(--pp-heading)",
  pageText: MAIN_TEXT,
  label: "color-mix(in srgb, var(--pp-heading) 62%, var(--pp-text))",
  textOnSurface: true,
  align: "center",
  gap: "0.875rem",
  headerSpace: "1.75rem",
};

/** Frosted dark glass over a photo: white text, dark enough behind it for 4.5:1 on any part of the photo. */
const FROSTED_DARK: Surface = {
  background: "rgba(20, 20, 20, 0.55)",
  border: "rgba(255, 255, 255, 0.14)",
  shadow: "0 10px 30px rgba(0, 0, 0, 0.22)",
  blur: "14px",
  radius: radius("0.5rem"),
  text: "#ffffff",
  muted: "rgba(255, 255, 255, 0.78)",
  tone: "dark",
};

/** White page text over a photo. */
const ON_PHOTO = {
  pageHeading: "#ffffff",
  pageText: "#ffffff",
  label: "rgba(255, 255, 255, 0.9)",
  pageTextShadow: "0 1px 12px rgba(0, 0, 0, 0.5)",
};

export const TEMPLATE_BLOCKS: Record<TemplateId, TemplateBlockConfig> = {
  default: { id: "default", name: "Orbfolio Default", family: "centered", tokens: CARD },
  classic: { id: "classic", name: "Orbit Classic", family: "centered", tokens: CARD },
  special: {
    id: "special",
    name: "Orbfolio Special",
    family: "centered",
    tokens: { ...CARD, align: "left", surface: { ...CARD_SURFACE, shadow: "none", radius: radius("0.75rem") } },
  },
  soft: {
    id: "soft",
    name: "Soft Pill",
    family: "centered",
    tokens: { ...CARD, surface: { ...CARD_SURFACE, shadow: "0 6px 20px rgba(15, 23, 42, 0.06)", radius: radius("1rem") } },
  },
  gradient: {
    id: "gradient",
    name: "Gradient Glow",
    family: "centered",
    tokens: {
      ...CARD,
      // Solid white cards on the accent gradient; the page's own text takes the color that reads on the accent.
      surface: {
        background: "rgba(255, 255, 255, 0.94)",
        border: "rgba(255, 255, 255, 0.9)",
        shadow: "0 10px 30px rgba(0, 0, 0, 0.12)",
        blur: "0px",
        radius: radius("0.5rem"),
        text: "#14110F",
        muted: softer("#14110F"),
        tone: "light",
      },
      pageHeading: "var(--pp-on-accent)",
      pageText: "var(--pp-on-accent)",
      label: "var(--pp-on-accent)",
    },
  },
  glass: {
    id: "glass",
    name: "Frosted Glass",
    family: "centered",
    tokens: {
      ...CARD,
      surface: {
        background: "rgba(255, 255, 255, 0.6)",
        border: "rgba(255, 255, 255, 0.85)",
        shadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
        blur: "16px",
        radius: radius("1.25rem"),
        text: "var(--pp-heading)",
        muted: softer("var(--pp-heading)"),
        tone: "light",
      },
    },
  },
  dusk: {
    id: "dusk",
    name: "Dusk",
    family: "centered",
    tokens: {
      ...CARD,
      surface: {
        background: "#1c1c22",
        border: "rgba(255, 255, 255, 0.1)",
        shadow: "0 12px 32px rgba(0, 0, 0, 0.35)",
        blur: "0px",
        radius: radius("0.75rem"),
        text: "#ffffff",
        muted: "rgba(255, 255, 255, 0.72)",
        tone: "dark",
      },
      pageHeading: "#ffffff",
      pageText: "rgba(255, 255, 255, 0.88)",
      label: "rgba(255, 255, 255, 0.7)",
    },
  },
  // Backdrop: every block on a beige card with dark text, over the photo.
  backdrop: {
    id: "backdrop",
    name: "Backdrop",
    family: "centered",
    tokens: {
      ...CARD,
      ...ON_PHOTO,
      surface: {
        background: "rgba(239, 228, 210, 0.96)",
        border: "rgba(255, 255, 255, 0.6)",
        shadow: "0 8px 24px rgba(0, 0, 0, 0.18)",
        blur: "10px",
        radius: radius("0.75rem"),
        text: "#14110F",
        muted: softer("#14110F"),
        tone: "light",
      },
    },
  },
  // Sunlit's photo is bright (water and sand), so its glass is darker than Backdrop's to keep text at 4.5:1.
  sunlit: {
    id: "sunlit",
    name: "Sunlit",
    family: "centered",
    tokens: { ...CARD, ...ON_PHOTO, surface: { ...FROSTED_DARK, background: "rgba(16, 16, 16, 0.72)", muted: "rgba(255, 255, 255, 0.85)", radius: radius("1.25rem") } },
  },
  boutique: {
    id: "boutique",
    name: "Boutique",
    family: "centered",
    tokens: {
      ...CARD,
      headingFont: '"Playfair Display", Georgia, serif',
      // A light accent tint with dark text, for every block (no more alternating dark buttons).
      surface: {
        ...CARD_SURFACE,
        background: "color-mix(in srgb, var(--pp-accent) 14%, #f6f5f4)",
        border: "transparent",
        shadow: "none",
        radius: radius("1.25rem"),
        text: "#14110F",
        muted: softer("#14110F"),
      },
    },
  },
  marble: {
    id: "marble",
    name: "Marble",
    family: "centered",
    tokens: {
      ...CARD,
      surface: {
        background: "rgba(255, 255, 255, 0.7)",
        border: "rgba(255, 255, 255, 0.9)",
        shadow: "0 6px 20px rgba(76, 29, 149, 0.08)",
        blur: "10px",
        radius: radius("0.75rem"),
        text: "#1e1b2e",
        muted: softer("#1e1b2e"),
        tone: "light",
      },
      pageHeading: "#1e1b2e",
      pageText: "#2e2a40",
      label: "#4a4560",
    },
  },
  split: { id: "split", name: "Split Showcase", family: "split", tokens: { ...CARD, align: "left" } },
  bento: {
    id: "bento",
    name: "Bento",
    family: "grid",
    tokens: { ...CARD, align: "left", surface: { ...CARD_SURFACE, radius: "var(--pp-card-radius, 22px)", shadow: "0 1px 3px rgba(15, 23, 42, 0.06)" } },
  },
  editorial: {
    id: "editorial",
    name: "Editorial",
    family: "magazine",
    tokens: {
      ...CARD,
      surface: { ...CARD_SURFACE, background: "transparent", border: "transparent", shadow: "none", radius: "0px" },
      inset: "0px",
      textOnSurface: false,
      align: "left",
      headerSpace: "2.25rem",
      headingFont: 'Georgia, "Times New Roman", serif',
    },
  },
};

export function templateBlocks(id: string | undefined): TemplateBlockConfig {
  return TEMPLATE_BLOCKS[(id ?? "default") as TemplateId] ?? TEMPLATE_BLOCKS.default;
}

/** The tokens as CSS variables for a wrapper element. */
export function blockTokenStyle(tokens: BlockTokens): CSSProperties {
  const { surface } = tokens;
  const dark = surface.tone === "dark";
  return {
    "--pb-surface": surface.background,
    "--pb-border": surface.border,
    "--pb-shadow": surface.shadow,
    "--pb-blur": surface.blur,
    "--pb-radius": surface.radius,
    "--pb-heading": surface.text,
    "--pb-text": surface.text,
    "--pb-muted": surface.muted,
    // "Read more" and similar: the accent when it passes 4.5:1 on this surface, else the text color, underlined.
    "--pb-link": dark ? "var(--pp-link-on-dark)" : "var(--pp-link-on-light)",
    "--pb-link-line": dark ? "var(--pp-link-on-dark-line)" : "var(--pp-link-on-light-line)",
    "--pb-inset": tokens.inset,
    "--pb-page-heading": tokens.pageHeading,
    "--pb-page-text": tokens.pageText,
    "--pb-label": tokens.label,
    "--pb-gap": tokens.gap,
    "--pb-header-space": tokens.headerSpace,
    "--pb-heading-font": tokens.headingFont ?? "inherit",
    "--pb-page-shadow": tokens.pageTextShadow ?? "none",
  } as CSSProperties;
}

/** Grid tile size when the owner hasn't picked one. */
export function defaultTileSize(kind: BlockType | "link" | "featured"): TileSize | "row" {
  switch (kind) {
    case "header":
      return "row";
    case "video":
      return "2x2";
    case "music":
    case "text":
    case "featured":
      return "2x1";
    default:
      return "1x1";
  }
}
