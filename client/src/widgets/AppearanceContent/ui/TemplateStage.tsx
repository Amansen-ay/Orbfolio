import { Check, Loader2, Monitor, SlidersHorizontal, Smartphone, Sparkles, type LucideIcon } from "lucide-react";
import { ScaleToFit } from "@/shared/ui/ScaleToFit";
import { DevicePreview, DeviceThumbnail } from "./DevicePreview";
import type { AppearanceOptions } from "@/shared/config/appearanceOptions";
import type { AppearanceColors, PreviewProfile } from "./TemplatePreviewPhone";
import { TEMPLATES_BY_DEVICE } from "../model/templates";
import { PREVIEW_BOX, type AnyTemplate, type Device } from "../model/devices";

type TemplateStageProps = {
  device: Device;
  onDeviceChange: (device: Device) => void;
  /** The template shown on the big preview. */
  previewing: AnyTemplate;
  /** The template the page currently uses on this device. */
  applied: AnyTemplate;
  colors: AppearanceColors;
  options?: AppearanceOptions;
  profile: PreviewProfile;
  banner?: string;
  onPreview: (template: AnyTemplate) => void;
  onApply: (template: AnyTemplate) => void;
  /** Opens the customize view for the template being previewed. */
  onCustomize: (template: AnyTemplate) => void;
  isSaving?: boolean;
  error?: string;
};

const DEVICES: { id: Device; label: string; icon: LucideIcon }[] = [
  { id: "phone", label: "Phone templates", icon: Smartphone },
  { id: "desktop", label: "Desktop templates", icon: Monitor },
];

/**
 * Dark showcase: a big live preview (phone or desktop browser) with the template's details beside it,
 * and every template for the chosen device in a scrolling strip underneath.
 */
export function TemplateStage({
  device,
  onDeviceChange,
  previewing,
  applied,
  colors,
  options,
  profile,
  banner,
  onPreview,
  onApply,
  onCustomize,
  isSaving,
  error,
}: TemplateStageProps) {
  const templates = TEMPLATES_BY_DEVICE[device];
  const template = templates.find((item) => item.id === previewing) ?? templates[0];
  const isApplied = template.id === applied;
  const box = PREVIEW_BOX[device];

  return (
    <section className="relative flex min-w-0 flex-col overflow-hidden rounded-3xl bg-zinc-950 text-white shadow-sm">
      {/* Subtle diagonal texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.035)_0_1px,transparent_1px_16px)]"
      />

      {/* Fixed height so templates show at full size; the page scrolls instead of shrinking them */}
      <div className="relative flex h-[720px]">
      {/* Preview: as large as the stage allows */}
      <div className={`relative min-h-0 min-w-0 flex-1 ${device === "desktop" ? "p-6" : "py-5"}`}>
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[75%] w-[55%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ backgroundColor: `${colors.accent}33` }}
        />
        <ScaleToFit key={device} width={box.width} height={box.height} maxScale={1.6}>
          <div key={template.id} className="fade-up h-full">
            <DevicePreview device={device} template={template.id} colors={colors} options={options} profile={profile} banner={banner} />
          </div>
        </ScaleToFit>
      </div>

      {/* Details */}
      <div className="relative flex min-h-0 w-[320px] shrink-0 flex-col justify-center overflow-y-auto border-l border-white/10 px-6 py-6 xl:w-[360px]">
        <div className="flex items-start justify-between gap-3">
          <span className="mt-0.5 inline-flex rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-300">
            {template.tag}
          </span>

          {/* Device switch */}
          <div role="radiogroup" aria-label="Device" className="flex gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
            {DEVICES.map(({ id, label, icon: Icon }) => {
              const isActive = id === device;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  aria-label={label}
                  title={label}
                  onClick={() => onDeviceChange(id)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                    isActive
                      ? "bg-orange-500 text-white shadow-[0_6px_16px_rgba(249,115,22,0.35)]"
                      : "text-zinc-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={15} />
                </button>
              );
            })}
          </div>
        </div>

        <div key={`${device}-${template.id}`} className="fade-up">
          <h2 className="mt-2.5 text-2xl font-bold tracking-tight">{template.name}</h2>
          <p className="mt-1.5 text-[13px] leading-5 text-zinc-400">{template.description}</p>

          <ul className="mt-3 space-y-1.5">
            {template.highlights.map((highlight) => (
              <li key={highlight} className="flex items-center gap-2 text-[13px] text-zinc-300">
                <Sparkles size={13} className="shrink-0 text-orange-400" />
                {highlight}
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {isApplied ? (
              <p className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 px-3.5 text-[13px] font-semibold text-zinc-200">
                <Check size={14} className="text-green-400" />
                Current template
              </p>
            ) : (
              <button
                type="button"
                onClick={() => onApply(template.id)}
                disabled={isSaving}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-semibold text-zinc-900 transition hover:bg-orange-50 disabled:opacity-70"
              >
                {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                {isSaving ? "Saving..." : "Use this template"}
              </button>
            )}

            <button
              type="button"
              onClick={() => onCustomize(template.id)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-orange-500 px-3.5 text-[13px] font-semibold text-white transition hover:bg-orange-600"
            >
              <SlidersHorizontal size={14} />
              Customize
            </button>
          </div>

          {error && (
            <p role="alert" className="mt-3 text-[13px] text-red-400">
              {error}
            </p>
          )}
        </div>

      </div>
      </div>

      {/* Every template for this device, in a strip under the preview */}
      <div className="relative border-t border-white/10 px-6 pb-4 pt-3">
        <p className="mb-2.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
          {device === "desktop" ? "Desktop" : "Phone"} templates · {templates.length}
        </p>

        <div
          key={device}
          className="fade-up -mx-1 flex gap-3 overflow-x-auto px-1 pb-1.5 pt-1 [scrollbar-color:rgba(255,255,255,0.2)_transparent] [scrollbar-width:thin]"
        >
          {templates.map((item) => {
            const isPreviewing = item.id === template.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onPreview(item.id)}
                aria-pressed={isPreviewing}
                className={`w-36 shrink-0 overflow-hidden rounded-xl border text-left transition ${
                  isPreviewing
                    ? "border-orange-400 ring-2 ring-orange-400/40"
                    : "border-white/10 hover:border-white/30"
                }`}
              >
                <div className="relative h-20 overflow-hidden bg-zinc-800/70">
                  <DeviceThumbnail device={device} template={item.id} colors={colors} options={options} profile={profile} banner={banner} />
                </div>
                <div className="flex items-center justify-between gap-2 bg-zinc-900 px-2.5 py-1.5">
                  <span className="truncate text-xs font-semibold text-zinc-100">{item.name}</span>
                  {item.id === applied && <Check size={13} className="shrink-0 text-green-400" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
