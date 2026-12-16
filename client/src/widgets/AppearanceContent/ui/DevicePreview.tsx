import { TemplatePreviewPhone, type AppearanceColors, type PreviewProfile, type TemplateVariant } from "./TemplatePreviewPhone";
import { TemplatePreviewDesktop, type DesktopTemplateVariant } from "./TemplatePreviewDesktop";
import type { AnyTemplate, Device } from "../model/devices";
import type { AppearanceOptions } from "@/shared/config/appearanceOptions";

type DevicePreviewProps = {
  device: Device;
  template: AnyTemplate;
  colors: AppearanceColors;
  profile?: PreviewProfile;
  banner?: string;
  options?: AppearanceOptions;
};

/** The big preview: a phone with a bezel, or a desktop browser window. */
export function DevicePreview({ device, template, colors, profile, banner, options }: DevicePreviewProps) {
  if (device === "desktop") {
    return (
      <div className="flex h-full items-center justify-center">
        <TemplatePreviewDesktop template={template as DesktopTemplateVariant} colors={colors} profile={profile} banner={banner} options={options} />
      </div>
    );
  }

  return (
    <div className="flex h-full items-center justify-center">
      <div className="rounded-[44px] bg-zinc-700 p-[6px] shadow-[0_30px_80px_rgba(0,0,0,0.6)] ring-1 ring-white/15">
        <TemplatePreviewPhone template={template as TemplateVariant} colors={colors} profile={profile} options={options} size="lg" />
      </div>
    </div>
  );
}

/** A small card-sized preview for the template list: the top of a phone, or a whole browser window. */
export function DeviceThumbnail({ device, template, colors, profile, banner, options }: DevicePreviewProps) {
  if (device === "desktop") {
    return (
      <div className="absolute left-1/2 top-1/2 origin-center -translate-x-1/2 -translate-y-1/2 scale-[0.19]">
        <TemplatePreviewDesktop template={template as DesktopTemplateVariant} colors={colors} profile={profile} banner={banner} options={options} />
      </div>
    );
  }

  return (
    <div className="absolute left-1/2 top-2.5 origin-top -translate-x-1/2 scale-[0.55]">
      <TemplatePreviewPhone template={template as TemplateVariant} colors={colors} profile={profile} options={options} size="sm" />
    </div>
  );
}
