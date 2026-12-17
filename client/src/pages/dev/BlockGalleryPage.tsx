import type { PublicProfile } from "@/shared/api/publicProfile";
import { useState, type CSSProperties } from "react";
import { TEMPLATE_BLOCKS } from "@/shared/config/templateBlocks";
import { ProfileTemplate } from "@/pages/PublicProfile/ui/ProfileTemplate";
import { BLOCK_FIXTURE } from "./blockFixture";

const FRAMES = { phone: { width: 390, height: 780 }, desktop: { width: 1280, height: 800 } };

/**
 * Development only (/dev/blocks): the same page, with every block type, in every template.
 * The acceptance check for the block system: scroll through and look for anything broken or unstyled.
 * Add ?template=<id>&device=phone|desktop to see one template on its own, and &social=icons|rows|both to try the
 * social links setting.
 */
/** The fixture with a social links setting, for ?social=icons|rows|both. */
function withSocial(social: string | null): PublicProfile {
  if (social !== "icons" && social !== "rows" && social !== "both") return BLOCK_FIXTURE;
  return {
    ...BLOCK_FIXTURE,
    appearance: {
      template: "default",
      colors: { background: "#FFF9F3", accent: "#f97316", username: "#f97316", text: "#71717a" },
      options: { socialLinks: social },
    },
  };
}

export function BlockGalleryPage() {
  const params = new URLSearchParams(window.location.search);
  const single = params.get("template");
  const [device, setDevice] = useState<keyof typeof FRAMES>(params.get("device") === "desktop" ? "desktop" : "phone");
  // ?template=glass renders just that template at the window's size, for screenshots.
  if (single) {
    return (
      <div style={{ "--pp-vh": "100vh" } as CSSProperties}>
        <ProfileTemplate profile={withSocial(params.get("social"))} desktop={device === "desktop"} template={single} />
      </div>
    );
  }
  const frame = FRAMES[device];
  const templates = Object.values(TEMPLATE_BLOCKS);

  return (
    <main className="min-h-dvh bg-zinc-100 p-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900">Block gallery</h1>
          <p className="text-sm text-zinc-500">{templates.length} templates · every block type · development only</p>
        </div>
        <div className="flex rounded-lg bg-white p-0.5 shadow-sm ring-1 ring-zinc-200">
          {(["phone", "desktop"] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={device === id}
              onClick={() => setDevice(id)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize ${device === id ? "bg-zinc-900 text-white" : "text-zinc-600 hover:text-zinc-900"}`}
            >
              {id}
            </button>
          ))}
        </div>
      </header>

      <div className="flex flex-wrap gap-8">
        {templates.map((template) => (
          <section key={template.id} className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold text-zinc-800">
              {template.name} <span className="font-normal text-zinc-500">· {template.id} · {template.family}</span>
            </h2>
            <div
              className="overflow-y-auto overflow-x-hidden rounded-2xl bg-white shadow-lg ring-1 ring-zinc-900/10 [transform:translateZ(0)]"
              style={{ width: frame.width, height: frame.height, "--pp-vh": `${frame.height}px` } as CSSProperties}
            >
              <ProfileTemplate profile={BLOCK_FIXTURE} desktop={device === "desktop"} template={template.id} />
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
