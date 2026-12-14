import type { AppearanceColors, TemplateVariant } from "../ui/TemplatePreviewPhone";

export type TemplateInfo = {
  id: TemplateVariant;
  name: string;
  tag: string;
  description: string;
  highlights: string[];
};

/** Every template a user can pick. Add new ones here and they show up in the strip. */
export const TEMPLATES: TemplateInfo[] = [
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
];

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
