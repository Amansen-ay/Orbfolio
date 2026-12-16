import type { TemplateVariant } from "../ui/TemplatePreviewPhone";
import type { DesktopTemplateVariant } from "../ui/TemplatePreviewDesktop";

export type Device = "phone" | "desktop";

/** A template id for either device. */
export type AnyTemplate = TemplateVariant | DesktopTemplateVariant;

/** Natural size of the desktop browser window. Callers scale it (ScaleToFit, or a CSS scale for thumbnails). */
export const DESKTOP_PREVIEW_WIDTH = 640;
export const DESKTOP_PREVIEW_HEIGHT = 400;

/**
 * Space the big preview needs, before scaling. The phone ("lg", 240 wide at 9:19) gets a 6px bezel;
 * the browser window gets a little room for its shadow.
 */
export const PREVIEW_BOX: Record<Device, { width: number; height: number }> = {
  phone: { width: 252, height: 519 },
  desktop: { width: DESKTOP_PREVIEW_WIDTH + 20, height: DESKTOP_PREVIEW_HEIGHT + 20 },
};
