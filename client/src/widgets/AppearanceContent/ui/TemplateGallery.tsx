import { useState } from "react";
import { ArrowRight, Check, Monitor, Smartphone, type LucideIcon } from "lucide-react";
import { ScaleToFit } from "@/shared/ui/ScaleToFit";
import type { AppearanceOptions } from "@/shared/config/appearanceOptions";
import { TemplatePreviewPhone, type AppearanceColors, type PreviewProfile, type TemplateVariant } from "./TemplatePreviewPhone";
import { TemplatePreviewDesktop, type DesktopTemplateVariant } from "./TemplatePreviewDesktop";
import { TEMPLATES_BY_DEVICE } from "../model/templates";
import { DESKTOP_PREVIEW_HEIGHT, DESKTOP_PREVIEW_WIDTH, type AnyTemplate, type Device } from "../model/devices";

type TemplateGalleryProps = {
  device: Device;
  onDeviceChange: (device: Device) => void;
  /** The template the page uses on this device. */
  applied: AnyTemplate;
  colors: AppearanceColors;
  options?: AppearanceOptions;
  profile: PreviewProfile;
  banner?: string;
  onOpen: (template: AnyTemplate) => void;
};

const DEVICES: { id: Device; label: string; icon: LucideIcon }[] = [
  { id: "phone", label: "Phone", icon: Smartphone },
  { id: "desktop", label: "Desktop", icon: Monitor },
];

/** Natural size of the phone preview ("lg": 240 wide at 9:19). */
const PHONE = { width: 240, height: Math.round((240 * 19) / 9) };

/**
 * Every template for a device as a grid of cards, shown with the user's name and sample links.
 * Clicking a card opens that template's full view.
 */
export function TemplateGallery({ device, onDeviceChange, applied, colors, options, profile, banner, onOpen }: TemplateGalleryProps) {
  const templates = TEMPLATES_BY_DEVICE[device];
  const tags = ["All", ...new Set(templates.map((item) => item.tag))];
  const [tag, setTag] = useState("All");
  const activeTag = tags.includes(tag) ? tag : "All";
  const shown = activeTag === "All" ? templates : templates.filter((item) => item.tag === activeTag);
  const isDesktop = device === "desktop";

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Choose a template</h2>
          <p className="mt-1 text-sm text-zinc-500">
            {templates.length} {isDesktop ? "desktop" : "phone"} layouts, shown with your own profile. Pick one to see it up close.
          </p>
        </div>

        <div role="radiogroup" aria-label="Device" className="flex gap-1 rounded-xl border border-zinc-200 bg-white p-1 shadow-sm">
          {DEVICES.map(({ id, label, icon: Icon }) => {
            const isActive = id === device;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => onDeviceChange(id)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition ${
                  isActive ? "bg-orange-500 text-white shadow-sm" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Style filter */}
      <div className="flex flex-wrap gap-2">
        {tags.map((item) => {
          const isActive = item === activeTag;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={isActive}
              onClick={() => setTag(item)}
              className={`h-8 rounded-full border px-3.5 text-[13px] font-semibold transition ${
                isActive
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      {/* Cards */}
      <div
        key={`${device}-${activeTag}`}
        className={`fade-up grid gap-5 ${
          isDesktop ? "grid-cols-1 md:grid-cols-2 2xl:grid-cols-3" : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
        }`}
      >
        {shown.map((item) => {
          const isApplied = item.id === applied;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpen(item.id)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-orange-200 hover:shadow-[0_18px_40px_rgba(24,24,27,0.10)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200"
            >
              {/* Preview */}
              <div className={`relative overflow-hidden bg-[#f6f3ef] ${isDesktop ? "aspect-[16/10] p-4" : "h-[340px] px-4 pt-5 pb-4"}`}>
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(24,24,27,0.06)_1px,transparent_1px)] [background-size:16px_16px]"
                />
                <div className="pointer-events-none relative h-full transition-transform duration-300 group-hover:scale-[1.03]">
                  {isDesktop ? (
                    <ScaleToFit width={DESKTOP_PREVIEW_WIDTH} height={DESKTOP_PREVIEW_HEIGHT}>
                      <TemplatePreviewDesktop
                        template={item.id as DesktopTemplateVariant}
                        colors={colors}
                        options={options}
                        profile={profile}
                        banner={banner}
                        links="sample"
                      />
                    </ScaleToFit>
                  ) : (
                    <ScaleToFit width={PHONE.width} height={PHONE.height}>
                      <TemplatePreviewPhone template={item.id as TemplateVariant} colors={colors} options={options} profile={profile} size="lg" links="sample" />
                    </ScaleToFit>
                  )}
                </div>

                {isApplied && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                    <Check size={12} strokeWidth={3} />
                    Current
                  </span>
                )}

                {/* Hover call to action */}
                <span className="absolute inset-x-0 bottom-3 flex justify-center opacity-0 transition duration-200 group-hover:opacity-100">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg">
                    View template
                    <ArrowRight size={13} />
                  </span>
                </span>
              </div>

              {/* Info */}
              <div className="flex flex-1 flex-col border-t border-zinc-100 px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-[15px] font-bold text-zinc-900">{item.name}</h3>
                  <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    {item.tag}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-500">{item.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
