import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { TemplateStage } from "./ui/TemplateStage";
import { CustomizeView } from "./ui/CustomizeView";
import type { AppearanceColors, TemplateVariant } from "./ui/TemplatePreviewPhone";
import { DEFAULT_COLORS } from "./model/templates";
import { usePreviewProfile } from "./model/usePreviewProfile";

/**
 * Two views in one page: the template gallery, and the customize editor (?view=customize).
 * The view lives in the URL so the browser back button returns to the gallery, and the page
 * stays mounted while switching, so edits are kept.
 */
export function AppearanceContent() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isCustomizing = searchParams.get("view") === "customize";

  const [applied, setApplied] = useState<TemplateVariant>("default");
  const [previewing, setPreviewing] = useState<TemplateVariant>("default");
  const [colors, setColors] = useState<AppearanceColors>(DEFAULT_COLORS);
  const profile = usePreviewProfile();

  const isCustomized = (Object.keys(DEFAULT_COLORS) as (keyof AppearanceColors)[]).some(
    (key) => colors[key].toLowerCase() !== DEFAULT_COLORS[key]
  );

  function openCustomize(template: TemplateVariant) {
    setApplied(template);
    setPreviewing(template);
    setSearchParams({ view: "customize" });
  }

  function closeCustomize() {
    setSearchParams({});
  }

  return (
    // Fills the space under the top bar (h-16) so everything is in view without scrolling.
    <main className="w-full p-5 lg:h-[calc(100dvh-4rem)]">
      <div key={isCustomizing ? "customize" : "gallery"} className="fade-up h-full">
        {isCustomizing ? (
          <CustomizeView
            template={applied}
            colors={colors}
            profile={profile}
            onChange={(key, value) => setColors((prev) => ({ ...prev, [key]: value }))}
            onReset={() => setColors(DEFAULT_COLORS)}
            canReset={isCustomized}
            onBack={closeCustomize}
          />
        ) : (
          <TemplateStage
            previewing={previewing}
            applied={applied}
            colors={colors}
            profile={profile}
            onPreview={setPreviewing}
            onApply={setApplied}
            onCustomize={openCustomize}
          />
        )}
      </div>
    </main>
  );
}
