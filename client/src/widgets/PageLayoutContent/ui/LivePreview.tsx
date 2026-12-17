import { useState, type CSSProperties, type ReactNode } from "react";
import { ExternalLink, Monitor, Smartphone } from "lucide-react";
import type { PublicProfile } from "@/shared/api/publicProfile";
import { ScaleToFit } from "@/shared/ui/ScaleToFit";
import { publicProfileUrl } from "@/shared/config/site";
import { templateBlocks } from "@/shared/config/templateBlocks";

export type PreviewDevice = "phone" | "desktop";

/** Draws the page in a template; the page component supplies it so this widget stays independent of the public page. */
export type RenderPreview = (profile: PublicProfile, device: PreviewDevice) => ReactNode;

const FRAMES: Record<PreviewDevice, { width: number; height: number }> = {
  phone: { width: 390, height: 800 },
  desktop: { width: 1280, height: 800 },
};

type LivePreviewProps = {
  profile: PublicProfile;
  render: RenderPreview;
};

/**
 * The real page, in the owner's template for each device, scaled into a frame that scrolls like a screen.
 * Fixed backgrounds stay inside the frame because the scaled wrapper becomes their containing block.
 */
export function LivePreview({ profile, render }: LivePreviewProps) {
  const [device, setDevice] = useState<PreviewDevice>("phone");
  const frame = FRAMES[device];
  // Frame minus the phone bezel (2 x 10px) or the browser bar (36px).
  const screenHeight = device === "desktop" ? frame.height - 36 : frame.height - 20;
  const templateId = device === "desktop" ? (profile.appearance?.desktopTemplate ?? "classic") : (profile.appearance?.template ?? "default");
  const templateName = templateBlocks(templateId).name;

  return (
    <aside className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] xl:sticky xl:top-6">
      <header className="flex items-center justify-between gap-3 border-b border-zinc-100 px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-zinc-900">Live preview</h2>
          <p className="truncate text-xs text-zinc-500">{templateName} · updates as you edit</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <div role="radiogroup" aria-label="Preview device" className="flex rounded-lg bg-zinc-100 p-0.5">
            {(["phone", "desktop"] as const).map((id) => {
              const Icon = id === "phone" ? Smartphone : Monitor;
              const active = id === device;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={id === "phone" ? "Phone" : "Desktop"}
                  title={id === "phone" ? "Phone" : "Desktop"}
                  onClick={() => setDevice(id)}
                  className={`flex h-7 w-8 items-center justify-center rounded-md transition ${active ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-800"}`}
                >
                  <Icon size={14} />
                </button>
              );
            })}
          </div>
          {profile.username && (
            <a
              href={publicProfileUrl(profile.username)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open your page in a new tab"
              title="Open your page"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:bg-zinc-50"
            >
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </header>

      <div className="h-[min(640px,calc(100dvh-12rem))] min-h-[420px] bg-[radial-gradient(circle,rgba(24,24,27,0.06)_1px,transparent_1px)] p-4 [background-size:16px_16px]">
        <ScaleToFit width={frame.width} height={frame.height}>
          <div
            className={`h-full w-full overflow-hidden bg-white shadow-[0_20px_50px_rgba(15,23,42,0.18)] ring-1 ring-zinc-900/10 ${device === "phone" ? "rounded-[44px] border-[10px] border-zinc-900" : "rounded-xl"}`}
          >
            {device === "desktop" && (
              <div className="flex h-9 items-center gap-1.5 border-b border-zinc-200 bg-zinc-50 px-4">
                <span className="h-3 w-3 rounded-full bg-zinc-300" />
                <span className="h-3 w-3 rounded-full bg-zinc-300" />
                <span className="h-3 w-3 rounded-full bg-zinc-300" />
              </div>
            )}
            {/* The screen: its transform makes it the box that fixed backgrounds fill, so they stay inside and don't scroll. */}
            <div className="relative overflow-hidden [transform:translateZ(0)]" style={{ height: screenHeight }}>
              <div className="h-full overflow-y-auto overflow-x-hidden" style={{ "--pp-vh": `${screenHeight}px` } as CSSProperties}>
                {render(profile, device)}
              </div>
            </div>
          </div>
        </ScaleToFit>
      </div>
    </aside>
  );
}
