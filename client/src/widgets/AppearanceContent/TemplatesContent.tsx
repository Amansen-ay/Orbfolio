import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { TemplateStage } from "./ui/TemplateStage";
import type { AnyTemplate, Device } from "./model/devices";
import { deviceFromParam, savedAppearance, templateFor, withTemplate } from "./model/appearanceState";
import { usePreviewProfile } from "./model/usePreviewProfile";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { useUpdateAppearance } from "@/shared/hooks/useUpdateAppearance";
import { errorMessage } from "@/shared/api/errorMessage";

/**
 * The Templates page: every phone and desktop template with a big live preview.
 * Apply switches the page's template right away; Customize opens the Appearance page for it.
 */
export function TemplatesContent() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const device = deviceFromParam(searchParams.get("device"));

  const { data: user, isLoading } = useCurrentUser();
  const saved = savedAppearance(user?.appearance);
  const profile = usePreviewProfile();
  const { mutate: save, isPending: isSaving, error, reset: clearError } = useUpdateAppearance();

  const [previewing, setPreviewing] = useState<Record<Device, AnyTemplate | null>>({ phone: null, desktop: null });
  const applied = templateFor(saved, device);

  function changeDevice(next: Device) {
    clearError();
    setSearchParams(next === "desktop" ? { device: next } : {}, { replace: true });
  }

  function customize(template: AnyTemplate) {
    const params = new URLSearchParams({ device });
    // Customizing a template that isn't applied yet starts the editor with it; saving there applies it.
    if (template !== applied) params.set("template", template);
    navigate(`/appearance?${params}`);
  }

  if (isLoading) {
    return (
      <main className="flex h-[calc(100dvh-4rem)] w-full items-center justify-center text-zinc-400">
        <Loader2 className="animate-spin" size={22} />
      </main>
    );
  }

  return (
    <main className="w-full p-5">
      <div className="fade-up">
        <TemplateStage
          device={device}
          onDeviceChange={changeDevice}
          previewing={previewing[device] ?? applied}
          applied={applied}
          colors={saved.colors}
          options={saved.options}
          profile={profile}
          banner={saved.banner}
          onPreview={(template) => setPreviewing((prev) => ({ ...prev, [device]: template }))}
          onApply={(template) => {
            clearError();
            save(withTemplate(saved, device, template));
          }}
          onCustomize={customize}
          isSaving={isSaving}
          error={error ? errorMessage(error, "Couldn't change your template. Please try again.") : undefined}
        />
      </div>
    </main>
  );
}
