import { ArrowLeft, Check, Palette, RotateCcw } from "lucide-react";
import { ScaleToFit } from "@/shared/ui/ScaleToFit";
import { ColorField } from "./ColorField";
import { TemplatePreviewPhone, type AppearanceColors, type PreviewProfile, type TemplateVariant } from "./TemplatePreviewPhone";
import { COLOR_FIELDS, TEMPLATES } from "../model/templates";

type CustomizeViewProps = {
  template: TemplateVariant;
  colors: AppearanceColors;
  profile: PreviewProfile;
  onChange: (key: keyof AppearanceColors, value: string) => void;
  onReset: () => void;
  canReset: boolean;
  onBack: () => void;
};

const PHONE_WIDTH = 260;
const PHONE_HEIGHT = 530;

/** Full editor for one template: a large live preview on the left, every control on the right. */
export function CustomizeView({ template, colors, profile, onChange, onReset, canReset, onBack }: CustomizeViewProps) {
  const info = TEMPLATES.find((item) => item.id === template) ?? TEMPLATES[0];

  return (
    <div className="flex h-full min-h-[560px] flex-col gap-4">
      {/* Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-700 transition hover:border-orange-200 hover:bg-orange-50"
          >
            <ArrowLeft size={16} />
            Templates
          </button>
          <p className="truncate text-sm text-zinc-500">
            Customizing <span className="font-semibold text-zinc-900">{info.name}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={!canReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <RotateCcw size={14} />
            Reset
          </button>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            <Check size={16} />
            Done
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-5 lg:flex-row">
        {/* Preview */}
        <section className="relative min-h-[480px] min-w-0 flex-1 overflow-hidden rounded-3xl border border-zinc-200 bg-[#FFF9F3]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(24,24,27,0.07)_1px,transparent_1px)] [background-size:18px_18px]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 h-[60%] w-[40%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
            style={{ backgroundColor: `${colors.accent}26` }}
          />
          <div className="absolute inset-0 p-6">
            <ScaleToFit width={PHONE_WIDTH} height={PHONE_HEIGHT} maxScale={1.2}>
              <div className="flex h-full items-center justify-center">
                <TemplatePreviewPhone template={template} colors={colors} profile={profile} size="lg" />
              </div>
            </ScaleToFit>
          </div>
          <span className="absolute left-4 top-4 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-zinc-500 shadow-sm backdrop-blur">
            Live preview
          </span>
        </section>

        {/* Controls */}
        <aside className="flex w-full shrink-0 flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm lg:w-[380px]">
          <div className="flex items-center gap-2.5 border-b border-zinc-100 px-5 py-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-500">
              <Palette size={16} />
            </span>
            <div>
              <h2 className="text-base font-bold text-zinc-900">Colors</h2>
              <p className="text-xs text-zinc-500">Pick a swatch or type a hex value.</p>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5">
            {COLOR_FIELDS.map(({ key, label, description }) => (
              <ColorField
                key={key}
                label={label}
                description={description}
                value={colors[key]}
                onChange={(hex) => onChange(key, hex)}
              />
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
