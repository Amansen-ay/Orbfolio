import { Check } from "lucide-react";
import { TemplatePreviewPhone, type AppearanceColors, type TemplateVariant } from "./TemplatePreviewPhone";

type TemplateSectionProps = {
  selected: TemplateVariant;
  onSelect: (template: TemplateVariant) => void;
  colors: AppearanceColors;
};

const TEMPLATES: { id: TemplateVariant; name: string; description: string }[] = [
  { id: "default", name: "Orbfolio Default", description: "Clean and minimal, focused on your links." },
  { id: "special", name: "Orbfolio Special", description: "Bold header with social icons and a link list." },
];

export function TemplateSection({ selected, onSelect, colors }: TemplateSectionProps) {
  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold text-zinc-900">Template</h2>

      <p className="mt-1 text-sm text-zinc-500">
        Choose a layout for your public page.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-5">
        {TEMPLATES.map((template) => {
          const isSelected = selected === template.id;

          return (
            <button
              key={template.id}
              type="button"
              onClick={() => onSelect(template.id)}
              className={`
                relative
                flex
                flex-col
                items-center
                gap-3
                rounded-2xl
                border-2
                p-4
                transition-all
                duration-200
                ${
                  isSelected
                    ? "border-orange-500 bg-orange-50/40"
                    : "border-zinc-200 hover:border-orange-200 hover:bg-orange-50/20"
                }
              `}
            >
              {isSelected && (
                <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-white">
                  <Check size={14} />
                </span>
              )}

              <TemplatePreviewPhone template={template.id} colors={colors} size="sm" />

              <div className="text-center">
                <p className={`text-sm font-semibold ${isSelected ? "text-orange-600" : "text-zinc-800"}`}>
                  {template.name}
                </p>

                <p className="mt-0.5 text-xs text-zinc-400">
                  {template.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
