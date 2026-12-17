import { useEffect, useState } from "react";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Eye, Loader2, Monitor, SlidersHorizontal, Smartphone } from "lucide-react";
import { ScaleToFit } from "@/shared/ui/ScaleToFit";
import type { AppearanceOptions } from "@/shared/config/appearanceOptions";
import { DevicePreview } from "./DevicePreview";
import type { AppearanceColors, PreviewProfile } from "./TemplatePreviewPhone";
import { TEMPLATES_BY_DEVICE } from "../model/templates";
import { PREVIEW_BOX, type AnyTemplate, type Device } from "../model/devices";

type TemplateDetailProps = {
  device: Device;
  template: AnyTemplate;
  /** The template the page uses on this device. */
  applied: AnyTemplate;
  colors: AppearanceColors;
  options?: AppearanceOptions;
  profile: PreviewProfile;
  banner?: string;
  onBack: () => void;
  /** Show another template (previous / next). */
  onNavigate: (template: AnyTemplate) => void;
  /** The template the page uses on the other device. */
  appliedOther: AnyTemplate;
  /** alsoOther: apply it to the other device too (only when that device has it). */
  onApply: (template: AnyTemplate, alsoOther: boolean) => void;
  onCustomize: (template: AnyTemplate) => void;
  isSaving?: boolean;
  error?: string;
};

/**
 * One template up close: a big preview with its details, Apply and Customize.
 * Sample links by default; the Live preview toggle swaps in the user's real links.
 * Previous / next (also the arrow keys) step through the other templates.
 */
export function TemplateDetail({
  device,
  template: templateId,
  applied,
  appliedOther,
  colors,
  options,
  profile,
  banner,
  onBack,
  onNavigate,
  onApply,
  onCustomize,
  isSaving,
  error,
}: TemplateDetailProps) {
  const templates = TEMPLATES_BY_DEVICE[device];
  const index = Math.max(0, templates.findIndex((item) => item.id === templateId));
  const template = templates[index];
  const previous = templates[(index - 1 + templates.length) % templates.length];
  const next = templates[(index + 1) % templates.length];
  const isApplied = template.id === applied;
  const otherDevice: Device = device === "desktop" ? "phone" : "desktop";
  const otherLabel = otherDevice === "desktop" ? "desktop" : "phone";
  // Most templates exist for both devices; those can be applied to both at once.
  const onOtherToo = TEMPLATES_BY_DEVICE[otherDevice].some((item) => item.id === template.id);
  const isAppliedOnOther = onOtherToo && appliedOther === template.id;
  // Both devices by default; remembers an unticked box only for the template it was unticked on.
  const [thisDeviceOnly, setThisDeviceOnly] = useState<AnyTemplate | null>(null);
  const applyBoth = onOtherToo && !isAppliedOnOther && thisDeviceOnly !== template.id;
  const box = PREVIEW_BOX[device];
  const DeviceIcon = device === "desktop" ? Monitor : Smartphone;
  // Stays on while flipping through templates.
  const [live, setLive] = useState(false);

  // Arrow keys step through templates (not while typing anywhere).
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      if (event.key === "ArrowLeft") onNavigate(previous.id);
      if (event.key === "ArrowRight") onNavigate(next.id);
      if (event.key === "Escape") onBack();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [previous.id, next.id, onNavigate, onBack]);

  return (
    <div className="flex flex-col gap-4">
      {/* Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-700 transition hover:border-orange-200 hover:bg-orange-50"
        >
          <ArrowLeft size={16} />
          All templates
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={live}
          onClick={() => setLive((on) => !on)}
          title={live ? "Showing your real links" : "Showing sample links"}
          className="ml-auto inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-white pl-3 pr-2 text-sm font-semibold text-zinc-700 transition hover:border-orange-200"
        >
          <Eye size={16} className={live ? "text-orange-500" : "text-zinc-400"} />
          Live preview
          <span className={`relative h-5 w-9 rounded-full transition-colors ${live ? "bg-orange-500" : "bg-zinc-200"}`}>
            <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${live ? "left-[18px]" : "left-0.5"}`} />
          </span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium tabular-nums text-zinc-500">
            {index + 1} / {templates.length}
          </span>
          <button
            type="button"
            onClick={() => onNavigate(previous.id)}
            aria-label={`Previous: ${previous.name}`}
            title={previous.name}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => onNavigate(next.id)}
            aria-label={`Next: ${next.name}`}
            title={next.name}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Preview: straight on the page, as large as the screen allows */}
        <section className="relative h-[calc(100dvh-10rem)] min-h-[560px] min-w-0">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[50%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
            style={{ backgroundColor: `${colors.accent}24` }}
          />
          <ScaleToFit width={box.width} height={box.height} maxScale={1.6}>
            <div key={template.id} className="fade-up h-full">
              <DevicePreview device={device} template={template.id} colors={colors} options={options} profile={profile} banner={banner} links={live ? "own" : "sample"} />
            </div>
          </ScaleToFit>
        </section>

        {/* Details */}
        <aside className="self-start rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm lg:sticky lg:top-5">
          <div key={template.id} className="fade-up">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-orange-600">
                {template.tag}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
                <DeviceIcon size={13} />
                {device === "desktop" ? "Desktop" : "Phone"} template
              </span>
              {isApplied && (
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600">
                  <Check size={12} strokeWidth={3} />
                  Current
                </span>
              )}
            </div>

            <h2 className="mt-3 text-2xl font-bold tracking-tight text-zinc-900">{template.name}</h2>
            <p className="mt-1.5 text-sm leading-6 text-zinc-500">{template.description}</p>

            <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">What you get</p>
            <ul className="mt-2.5 space-y-2">
              {template.highlights.map((highlight) => (
                <li key={highlight} className="flex items-center gap-2.5 text-sm text-zinc-700">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-500">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-col gap-2">
              {isApplied ? (
                <>
                  <p className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-sm font-semibold text-emerald-700">
                    <Check size={16} />
                    {isAppliedOnOther ? "You're using this on phone and desktop" : `You're using this on ${device}`}
                  </p>
                  {onOtherToo && !isAppliedOnOther && (
                    <button
                      type="button"
                      onClick={() => onApply(template.id, true)}
                      disabled={isSaving}
                      className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-orange-500 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-70"
                    >
                      {isSaving ? <Loader2 size={16} className="animate-spin" /> : otherDevice === "desktop" ? <Monitor size={16} /> : <Smartphone size={16} />}
                      {isSaving ? "Saving..." : `Also use on ${otherLabel}`}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onApply(template.id, applyBoth)}
                    disabled={isSaving}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-orange-500 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-70"
                  >
                    {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                    {isSaving ? "Saving..." : applyBoth ? "Use on phone and desktop" : `Use on ${device}`}
                  </button>
                  {onOtherToo && !isAppliedOnOther && (
                    <label className="flex cursor-pointer items-center gap-2 px-1 text-[13px] text-zinc-600">
                      <input
                        type="checkbox"
                        checked={applyBoth}
                        onChange={(event) => setThisDeviceOnly(event.target.checked ? null : template.id)}
                        className="h-4 w-4 rounded border-zinc-300 accent-orange-500"
                      />
                      Also use on {otherLabel}
                    </label>
                  )}
                  {!onOtherToo && (
                    <p className="px-1 text-xs text-zinc-400">Only available on {device}. Your {otherLabel} template stays the same.</p>
                  )}
                </>
              )}

              <button
                type="button"
                onClick={() => onCustomize(template.id)}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white text-sm font-semibold text-zinc-700 transition hover:border-orange-200 hover:bg-orange-50"
              >
                <SlidersHorizontal size={16} />
                Customize
              </button>
            </div>

            {error && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Neighbours */}
            <div className="mt-6 grid grid-cols-2 gap-2 border-t border-zinc-100 pt-5">
              <button
                type="button"
                onClick={() => onNavigate(previous.id)}
                className="flex min-w-0 flex-col items-start rounded-xl border border-zinc-200 px-3 py-2 text-left transition hover:border-zinc-300 hover:bg-zinc-50"
              >
                <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-zinc-400">
                  <ChevronLeft size={12} /> Previous
                </span>
                <span className="w-full truncate text-sm font-semibold text-zinc-800">{previous.name}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate(next.id)}
                className="flex min-w-0 flex-col items-end rounded-xl border border-zinc-200 px-3 py-2 text-right transition hover:border-zinc-300 hover:bg-zinc-50"
              >
                <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-zinc-400">
                  Next <ChevronRight size={12} />
                </span>
                <span className="w-full truncate text-sm font-semibold text-zinc-800">{next.name}</span>
              </button>
            </div>
            <p className="mt-3 text-center text-xs text-zinc-400">Tip: use ← and → to flip through templates.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
