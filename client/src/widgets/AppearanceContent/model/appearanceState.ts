import type { AppearanceColors, TemplateVariant } from "../ui/TemplatePreviewPhone";
import type { DesktopTemplateVariant } from "../ui/TemplatePreviewDesktop";
import { DEFAULT_COLORS, DEFAULT_DESKTOP_TEMPLATE, TEMPLATES_BY_DEVICE } from "./templates";
import type { AnyTemplate, Device } from "./devices";
import type { SavedAppearance } from "@/shared/api/user";
import type { AppearanceOptions } from "@/shared/config/appearanceOptions";

/** A saved appearance with every field filled in (the banner stays optional: missing means the default). */
export type Appearance = Required<Omit<SavedAppearance, "banner" | "options">> & {
  banner?: string;
  options: AppearanceOptions;
};

export const DEFAULT_APPEARANCE: Appearance = {
  template: "default",
  desktopTemplate: DEFAULT_DESKTOP_TEMPLATE,
  colors: DEFAULT_COLORS,
  options: {},
};

/** The user's saved appearance with defaults filled in. */
export function savedAppearance(appearance: SavedAppearance | undefined): Appearance {
  return { ...DEFAULT_APPEARANCE, ...appearance, options: appearance?.options ?? {} };
}

export function sameColors(a: AppearanceColors, b: AppearanceColors) {
  return (Object.keys(a) as (keyof AppearanceColors)[]).every((key) => a[key].toLowerCase() === b[key].toLowerCase());
}

/** Options without the unset keys, so {} and { font: undefined } count as the same. */
export function cleanOptions(options: AppearanceOptions): AppearanceOptions {
  return Object.fromEntries(Object.entries(options).filter(([, value]) => value !== undefined)) as AppearanceOptions;
}

export function sameOptions(a: AppearanceOptions, b: AppearanceOptions) {
  const left = cleanOptions(a);
  const right = cleanOptions(b);
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]) as Set<keyof AppearanceOptions>;
  return [...keys].every((key) => left[key] === right[key]);
}

export function sameAppearance(a: Appearance, b: Appearance) {
  return (
    a.template === b.template &&
    a.desktopTemplate === b.desktopTemplate &&
    (a.banner ?? "") === (b.banner ?? "") &&
    sameColors(a.colors, b.colors) &&
    sameOptions(a.options, b.options)
  );
}

/** The template a device uses in an appearance. */
export function templateFor(appearance: Appearance, device: Device): AnyTemplate {
  return device === "desktop" ? appearance.desktopTemplate : appearance.template;
}

/** A copy of the appearance with the device's template swapped. */
export function withTemplate(appearance: Appearance, device: Device, template: AnyTemplate): Appearance {
  return device === "desktop"
    ? { ...appearance, desktopTemplate: template as DesktopTemplateVariant }
    : { ...appearance, template: template as TemplateVariant };
}

/** Reads ?device= from the address. Phone unless it says desktop. */
export function deviceFromParam(value: string | null): Device {
  return value === "desktop" ? "desktop" : "phone";
}

/** Reads ?template= and keeps it only if it is a real template for the device. */
export function templateFromParam(value: string | null, device: Device): AnyTemplate | null {
  return TEMPLATES_BY_DEVICE[device].some((item) => item.id === value) ? (value as AnyTemplate) : null;
}
