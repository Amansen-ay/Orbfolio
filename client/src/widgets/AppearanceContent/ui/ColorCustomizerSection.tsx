import { ColorField } from "./ColorField";
import type { AppearanceColors } from "./TemplatePreviewPhone";

type ColorCustomizerSectionProps = {
  colors: AppearanceColors;
  onChange: (key: keyof AppearanceColors, value: string) => void;
};

export function ColorCustomizerSection({ colors, onChange }: ColorCustomizerSectionProps) {
  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold text-zinc-900">Colors</h2>

      <p className="mt-1 text-sm text-zinc-500">
        Pick a hex value or a swatch to customize your page.
      </p>

      <div className="mt-3">
        <ColorField
          label="Accent Color"
          description="Buttons, links and icons"
          value={colors.accent}
          onChange={(hex) => onChange("accent", hex)}
        />

        <ColorField
          label="Username Color"
          description="Your @handle and social icons"
          value={colors.username}
          onChange={(hex) => onChange("username", hex)}
        />

        <ColorField
          label="Text Color"
          description="Bio and secondary text"
          value={colors.text}
          onChange={(hex) => onChange("text", hex)}
        />

        <ColorField
          label="Background Color"
          description="Your page background"
          value={colors.background}
          onChange={(hex) => onChange("background", hex)}
        />
      </div>
    </section>
  );
}
