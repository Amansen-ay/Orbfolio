import { useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { TemplateSection } from "./ui/TemplateSection";
import { ColorCustomizerSection } from "./ui/ColorCustomizerSection";
import { TemplatePreviewPhone, type AppearanceColors, type TemplateVariant } from "./ui/TemplatePreviewPhone";

const DEFAULT_COLORS: AppearanceColors = {
  background: "#ffffff",
  accent: "#f97316",
  username: "#f97316",
  text: "#71717a",
};

export function AppearanceContent() {
  const [template, setTemplate] = useState<TemplateVariant>("default");
  const [colors, setColors] = useState<AppearanceColors>(DEFAULT_COLORS);

  function handleColorChange(key: keyof AppearanceColors, value: string) {
    setColors((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <main className="flex w-full flex-row">

      {/* Left section */}

      <section className="flex w-[65%] flex-col gap-5 p-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Appearance</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Choose a template and colors for your public page.
          </p>
        </div>

        <TemplateSection selected={template} onSelect={setTemplate} colors={colors} />
        <ColorCustomizerSection colors={colors} onChange={handleColorChange} />
      </section>

      {/* Right section */}

      <section className="w-[35%] p-5">
        <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-zinc-900">
              Live Preview
            </h2>

            <div className="flex gap-2">
              <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-orange-300 bg-orange-50 text-orange-500">
                <Monitor size={15} />
              </button>

              <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-100">
                <Smartphone size={15} />
              </button>
            </div>
          </div>

          <div className="mt-5 flex justify-center">
            <TemplatePreviewPhone template={template} colors={colors} size="lg" />
          </div>
        </div>
      </section>
    </main>
  );
}
