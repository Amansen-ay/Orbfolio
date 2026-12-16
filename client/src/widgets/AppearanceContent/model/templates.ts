import type { AppearanceColors, TemplateVariant } from "../ui/TemplatePreviewPhone";
import type { DesktopTemplateVariant } from "../ui/TemplatePreviewDesktop";
import type { AnyTemplate, Device } from "./devices";

export type TemplateInfo<T extends AnyTemplate = AnyTemplate> = {
  id: T;
  name: string;
  tag: string;
  description: string;
  highlights: string[];
};

/** Templates for the page on phones. Add new ones here and they show up in the gallery. */
export const PHONE_TEMPLATES: TemplateInfo<TemplateVariant>[] = [
  {
    id: "default",
    name: "Orbfolio Default",
    tag: "Minimal",
    description: "Clean and minimal, focused on your links. The safe choice for any profile.",
    highlights: ["Large avatar and name", "Full-width link buttons", "Location and bio up top"],
  },
  {
    id: "special",
    name: "Orbfolio Special",
    tag: "Creator",
    description: "Bold header with social icons and a compact link list. Great when you have many links.",
    highlights: ["Social icon row", "Compact link list", "Orbfolio footer"],
  },
  {
    id: "bento",
    name: "Bento Pocket",
    tag: "Grid",
    description: "Your links as a tidy grid of tiles, with your top link as a big featured tile.",
    highlights: ["Profile card header", "Featured first link", "Two-column link tiles"],
  },
  {
    id: "editorial",
    name: "Editorial Mono",
    tag: "Magazine",
    description: "Big, bold type and a numbered link list. Reads like the cover of a magazine.",
    highlights: ["Oversized name", "Numbered links", "No boxes, just type"],
  },
  {
    id: "soft",
    name: "Soft Pill",
    tag: "Soft",
    description: "Rounded pill buttons with soft shadows and brand icons. Friendly, light and easy to tap.",
    highlights: ["Large round photo", "@username as the headline", "Soft shadowed buttons"],
  },
  {
    id: "gradient",
    name: "Gradient Glow",
    tag: "Gradient",
    description: "A full-page gradient in your accent color with clean outlined buttons.",
    highlights: ["Full-page accent gradient", "White outlined buttons", "Bold and colorful"],
  },
  {
    id: "glass",
    name: "Frosted Glass",
    tag: "Glass",
    description: "Soft color blobs behind frosted glass buttons, with your socials as icons under your name.",
    highlights: ["Frosted glass buttons", "Social icon row", "Dreamy color blobs"],
  },
  {
    id: "dusk",
    name: "Dusk",
    tag: "Dark",
    description: "A dark backdrop lit by your accent color, solid buttons and big social icons at the bottom.",
    highlights: ["Dark mode look", "Solid accent buttons", "Big social icons"],
  },
  {
    id: "backdrop",
    name: "Backdrop",
    tag: "Photo",
    description: "A photo fills the whole page (desert dunes until you upload yours) with soft accent buttons and white text.",
    highlights: ["Full-page photo", "Solid accent buttons", "Social icons at the bottom"],
  },
  {
    id: "sunlit",
    name: "Sunlit",
    tag: "Photo",
    description: "A bright photo behind clean white pill buttons. Light, airy and easy to read.",
    highlights: ["Full-page photo", "White pill buttons", "Social icons at the bottom"],
  },
  {
    id: "boutique",
    name: "Boutique",
    tag: "Elegant",
    description: "A slanted cover photo, an elegant serif name and buttons in alternating light and dark.",
    highlights: ["Cover photo", "Serif name", "Alternating buttons"],
  },
  {
    id: "marble",
    name: "Marble",
    tag: "Artsy",
    description: "Swirled pastel color with a friendly “Welcome to my site” greeting.",
    highlights: ["Swirled color background", "Welcome greeting", "Translucent accent buttons"],
  },
];

/** Templates for the page on computers. */
export const DESKTOP_TEMPLATES: TemplateInfo<DesktopTemplateVariant>[] = [
  {
    id: "classic",
    name: "Orbit Classic",
    tag: "Centered",
    description: "Dark orbit cover with your profile and links in one centered column.",
    highlights: ["Orbit cover header", "Centered profile", "One clean link column"],
  },
  {
    id: "split",
    name: "Split Showcase",
    tag: "Wide",
    description: "Profile on the left, links in a grid on the right. Makes full use of a wide screen.",
    highlights: ["Profile side panel", "Two-column link grid", "Room for many links"],
  },
  {
    id: "bento",
    name: "Bento Board",
    tag: "Grid",
    description: "A playful board of tiles in different sizes: profile, featured link, location and more.",
    highlights: ["Mixed-size tiles", "Featured first link", "Location tile"],
  },
  {
    id: "editorial",
    name: "Editorial Spread",
    tag: "Magazine",
    description: "A magazine spread: your name huge on the left, numbered links on the right.",
    highlights: ["Oversized name", "Numbered links", "Lots of white space"],
  },
  {
    id: "soft",
    name: "Soft Pill",
    tag: "Soft",
    description: "Rounded pill buttons with soft shadows and brand icons. Links sit in two columns on wide screens.",
    highlights: ["Large round photo", "@username as the headline", "Soft shadowed buttons"],
  },
  {
    id: "gradient",
    name: "Gradient Glow",
    tag: "Gradient",
    description: "A full-page gradient in your accent color with outlined buttons in two columns.",
    highlights: ["Full-page accent gradient", "White outlined buttons", "Bold and colorful"],
  },
  {
    id: "glass",
    name: "Frosted Glass",
    tag: "Glass",
    description: "Soft color blobs behind frosted glass buttons, with your socials as icons under your name.",
    highlights: ["Frosted glass buttons", "Social icon row", "Dreamy color blobs"],
  },
  {
    id: "dusk",
    name: "Dusk",
    tag: "Dark",
    description: "A dark backdrop lit by your accent color, solid buttons and big social icons at the bottom.",
    highlights: ["Dark mode look", "Solid accent buttons", "Big social icons"],
  },
  {
    id: "backdrop",
    name: "Backdrop",
    tag: "Photo",
    description: "A photo fills the whole page (desert dunes until you upload yours) with soft accent buttons and white text.",
    highlights: ["Full-page photo", "Solid accent buttons", "Social icons at the bottom"],
  },
  {
    id: "sunlit",
    name: "Sunlit",
    tag: "Photo",
    description: "A bright photo behind clean white pill buttons. Light, airy and easy to read.",
    highlights: ["Full-page photo", "White pill buttons", "Social icons at the bottom"],
  },
  {
    id: "boutique",
    name: "Boutique",
    tag: "Elegant",
    description: "A slanted cover photo, an elegant serif name and buttons in alternating light and dark.",
    highlights: ["Cover photo", "Serif name", "Alternating buttons"],
  },
  {
    id: "marble",
    name: "Marble",
    tag: "Artsy",
    description: "Swirled pastel color with a friendly “Welcome to my site” greeting and a centered link column.",
    highlights: ["Swirled color background", "Welcome greeting", "Translucent accent buttons"],
  },
];

export const TEMPLATES_BY_DEVICE: Record<Device, TemplateInfo[]> = {
  phone: PHONE_TEMPLATES,
  desktop: DESKTOP_TEMPLATES,
};

export const DEFAULT_DESKTOP_TEMPLATE: DesktopTemplateVariant = "classic";

export const DEFAULT_COLORS: AppearanceColors = {
  background: "#ffffff",
  accent: "#f97316",
  username: "#f97316",
  text: "#71717a",
};

export const COLOR_FIELDS: { key: keyof AppearanceColors; label: string; description: string }[] = [
  { key: "accent", label: "Accent", description: "Buttons, links and icons" },
  { key: "username", label: "Username", description: "Your @handle and social icons" },
  { key: "text", label: "Text", description: "Bio and secondary text" },
  { key: "background", label: "Background", description: "Your page background" },
];
