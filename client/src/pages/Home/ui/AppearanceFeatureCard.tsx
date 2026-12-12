import { useState } from "react";
import { Palette } from "lucide-react";
import {
  TemplatePreviewPhone,
  type AppearanceColors,
  type TemplateVariant,
} from "@/widgets/AppearanceContent/ui/TemplatePreviewPhone";

// Same defaults and presets as the Appearance page, so this demo matches a real orbit.
const DEFAULT_COLORS: AppearanceColors = {
  background: "#ffffff",
  accent: "#f97316",
  username: "#f97316",
  text: "#71717a",
};

const ACCENTS = [
  { name: "Orange", hex: "#f97316" },
  { name: "Red", hex: "#ef4444" },
  { name: "Green", hex: "#22c55e" },
  { name: "Blue", hex: "#3b82f6" },
  { name: "Purple", hex: "#a855f7" },
  { name: "Pink", hex: "#ec4899" },
];

const TEMPLATES: { id: TemplateVariant; label: string }[] = [
  { id: "default", label: "Default" },
  { id: "special", label: "Special" },
];

export function AppearanceFeatureCard() {
  const [template, setTemplate] = useState<TemplateVariant>("default");
  const [accent, setAccent] = useState(DEFAULT_COLORS.accent);

  const colors: AppearanceColors = { ...DEFAULT_COLORS, accent, username: accent };

  return (
    <div className="relative flex flex-col overflow-hidden rounded-[28px] bg-zinc-900 p-8 text-white">
      <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-orange-500/30 blur-3xl" />

      <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-orange-400">
        <Palette size={22} />
      </div>
      <h3 className="relative mt-5 text-2xl font-bold">Make it unmistakably yours</h3>
      <p className="relative mt-2 text-zinc-400">
        Pick a template, then tune the colors until it matches your brand. Try it:
      </p>

      {/* Template switch */}
      <div className="relative mt-6 inline-flex w-fit rounded-full bg-white/10 p-1" role="radiogroup" aria-label="Template">
        {TEMPLATES.map(({ id, label }) => {
          const isSelected = template === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setTemplate(id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                isSelected ? "bg-white text-zinc-900" : "text-zinc-300 hover:text-white"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Accent color */}
      <div className="relative mt-4 flex gap-2.5" role="radiogroup" aria-label="Accent color">
        {ACCENTS.map(({ name, hex }) => {
          const isSelected = accent === hex;
          return (
            <button
              key={hex}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={name}
              title={name}
              onClick={() => setAccent(hex)}
              style={{ backgroundColor: hex }}
              className={`h-8 w-8 rounded-full transition hover:-translate-y-0.5 ${
                isSelected ? "ring-2 ring-white ring-offset-2 ring-offset-zinc-900" : "ring-1 ring-white/10"
              }`}
            />
          );
        })}
      </div>

      {/* The real template renderer used on the Appearance page */}
      <div className="relative mt-7 flex flex-1 items-end justify-center">
        <TemplatePreviewPhone template={template} colors={colors} size="sm" />
      </div>
    </div>
  );
}
