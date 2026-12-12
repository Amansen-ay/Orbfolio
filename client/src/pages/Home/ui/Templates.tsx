import {
  TemplatePreviewPhone,
  type AppearanceColors,
  type TemplateVariant,
} from "@/widgets/AppearanceContent/ui/TemplatePreviewPhone";

// Real templates and preset colors from the Appearance page.
const SHOWCASE: { template: TemplateVariant; accent: string; label: string; tilt: string }[] = [
  { template: "default", accent: "#3b82f6", label: "Default · Blue", tilt: "-rotate-6 md:translate-y-6" },
  { template: "special", accent: "#ec4899", label: "Special · Pink", tilt: "rotate-0" },
  { template: "default", accent: "#f97316", label: "Default · Orange", tilt: "rotate-0 md:-translate-y-4" },
  { template: "special", accent: "#22c55e", label: "Special · Green", tilt: "rotate-0" },
  { template: "default", accent: "#a855f7", label: "Default · Purple", tilt: "rotate-6 md:translate-y-6" },
];

function colorsFor(accent: string): AppearanceColors {
  return { background: "#ffffff", accent, username: accent, text: "#71717a" };
}

export function Templates() {
  return (
    <section id="templates" className="scroll-mt-20 overflow-hidden py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-500">Templates</p>
          <h2 className="mt-3 text-4xl font-black tracking-tight text-zinc-900 sm:text-5xl">
            Start beautiful. Stay you.
          </h2>
          <p className="mt-4 text-lg text-zinc-600">
            Choose a template, then customize the colors until it feels like home.
          </p>
        </div>

        <div className="mt-16 flex snap-x gap-6 overflow-x-auto pb-10 md:justify-center md:overflow-visible">
          {SHOWCASE.map((item) => (
            <div
              key={item.label}
              className={`group flex shrink-0 snap-center flex-col items-center transition duration-300 hover:z-10 hover:-translate-y-3 ${item.tilt}`}
            >
              <div className="rounded-[28px] shadow-[0_25px_60px_rgba(15,23,42,0.18)]">
                <TemplatePreviewPhone template={item.template} colors={colorsFor(item.accent)} size="sm" />
              </div>
              <p className="mt-4 text-sm font-semibold text-zinc-500 transition group-hover:text-zinc-900">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
