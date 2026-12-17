import { TemplatePreviewPhone, type AppearanceColors, type PreviewProfile, type TemplateVariant } from "./TemplatePreviewPhone";
import { TemplatePreviewDesktop, type DesktopTemplateVariant } from "./TemplatePreviewDesktop";
import type { AnyTemplate, Device } from "../model/devices";
import type { AppearanceOptions } from "@/shared/config/appearanceOptions";
import type { LinkSource } from "../model/previewProfile";

type DevicePreviewProps = {
  device: Device;
  template: AnyTemplate;
  colors: AppearanceColors;
  profile?: PreviewProfile;
  banner?: string;
  options?: AppearanceOptions;
  links?: LinkSource;
};

/** The big preview: a phone (its frame is part of TemplatePreviewPhone), or a desktop browser window. */
export function DevicePreview({ device, template, colors, profile, banner, options, links }: DevicePreviewProps) {
  if (device === "desktop") {
    return (
      <div className="flex h-full items-center justify-center">
        <TemplatePreviewDesktop template={template as DesktopTemplateVariant} colors={colors} profile={profile} banner={banner} options={options} links={links} />
      </div>
    );
  }

  return (
    <div className="flex h-full items-center justify-center">
      <TemplatePreviewPhone template={template as TemplateVariant} colors={colors} profile={profile} options={options} size="lg" links={links} />
    </div>
  );
}
