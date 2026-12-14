import { Check, SlidersHorizontal, Sparkles } from "lucide-react";
import { ScaleToFit } from "@/shared/ui/ScaleToFit";
import { TemplatePreviewPhone, type AppearanceColors, type PreviewProfile, type TemplateVariant } from "./TemplatePreviewPhone";
import { TEMPLATES } from "../model/templates";

type TemplateStageProps = {
  /** The template shown on the big phone. */
  previewing: TemplateVariant;
  /** The template the page currently uses. */
  applied: TemplateVariant;
  colors: AppearanceColors;
  profile: PreviewProfile;
  onPreview: (template: TemplateVariant) => void;
  onApply: (template: TemplateVariant) => void;
  /** Opens the customize view for the template being previewed. */
  onCustomize: (template: TemplateVariant) => void;
};

// TemplatePreviewPhone "lg" is 240 wide at 9:19 (≈507 tall); the bezel adds 6px a side.
const PHONE_WIDTH = 252;
const PHONE_HEIGHT = 519;

/**
 * Dark showcase: a big live phone using the stage's full height, with the template's details
 * and every available template beside it.
 */
export function TemplateStage({ previewing, applied, colors, profile, onPreview, onApply, onCustomize }: TemplateStageProps) {
  const template = TEMPLATES.find((item) => item.id === previewing) ?? TEMPLATES[0];
  const isApplied = template.id === applied;

  return (
    <section className="relative flex h-full min-h-[620px] min-w-0 overflow-hidden rounded-3xl bg-zinc-950 text-white shadow-sm lg:min-h-0">
      {/* Subtle diagonal texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.035)_0_1px,transparent_1px_16px)]"
      />

      {/* Phone: as large as the stage allows */}
      <div className="relative min-h-0 min-w-0 flex-1 py-6">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[75%] w-[55%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ backgroundColor: `${colors.accent}33` }}
        />
        <ScaleToFit width={PHONE_WIDTH} height={PHONE_HEIGHT} maxScale={1.6}>
          <div key={template.id} className="fade-up rounded-[44px] bg-zinc-700 p-[6px] shadow-[0_30px_80px_rgba(0,0,0,0.6)] ring-1 ring-white/15">
            <TemplatePreviewPhone template={template.id} colors={colors} profile={profile} size="lg" />
          </div>
        </ScaleToFit>
      </div>

      {/* Details and every template */}
      <div className="relative flex w-[320px] shrink-0 flex-col overflow-y-auto border-l border-white/10 px-6 py-6 xl:w-[360px]">
        <div key={template.id} className="fade-up">
          <span className="inline-flex rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-300">
            {template.tag}
          </span>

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
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-semibold text-zinc-900 transition hover:bg-orange-50"
              >
                <Check size={14} />
                Use this template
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
        </div>

        <div className="mt-auto pt-6">
          <p className="mb-2.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            All templates · {TEMPLATES.length}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {TEMPLATES.map((item) => {
              const isPreviewing = item.id === previewing;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onPreview(item.id)}
                  aria-pressed={isPreviewing}
                  className={`overflow-hidden rounded-xl border text-left transition ${
                    isPreviewing
                      ? "border-orange-400 ring-2 ring-orange-400/40"
                      : "border-white/10 hover:border-white/30"
                  }`}
                >
                  {/* Top of the phone, cropped */}
                  <div className="relative h-20 overflow-hidden bg-zinc-800/70">
                    <div className="absolute left-1/2 top-2.5 origin-top -translate-x-1/2 scale-[0.55]">
                      <TemplatePreviewPhone template={item.id} colors={colors} profile={profile} size="sm" />
                    </div>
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
      </div>
    </section>
  );
}
