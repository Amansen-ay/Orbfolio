import { useNavigate, useSearchParams } from "react-router-dom";
import { TemplateDetailSkeleton, TemplateGallerySkeleton } from "./ui/PageSkeletons";
import { TemplateGallery } from "./ui/TemplateGallery";
import { TemplateDetail } from "./ui/TemplateDetail";
import type { AnyTemplate, Device } from "./model/devices";
import { deviceFromParam, savedAppearance, templateFor, templateFromParam, withTemplate } from "./model/appearanceState";
import { usePreviewProfile } from "./model/usePreviewProfile";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { useUpdateAppearance } from "@/shared/hooks/useUpdateAppearance";
import { errorMessage } from "@/shared/api/errorMessage";

/**
 * The Templates page. First a grid of every template for the device; picking one opens its full
 * view (?template=), where it can be applied or customized. The address keeps the state, so the
 * browser's Back button returns to the grid.
 */
export function TemplatesContent() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const device = deviceFromParam(searchParams.get("device"));
  const opened = templateFromParam(searchParams.get("template"), device);

  const { data: user, isLoading } = useCurrentUser();
  const saved = savedAppearance(user?.appearance);
  const profile = usePreviewProfile();
  const { mutate: save, isPending: isSaving, error, reset: clearError } = useUpdateAppearance();
  const applied = templateFor(saved, device);

  function show(nextDevice: Device, template: AnyTemplate | null, replace = false) {
    clearError();
    const params: Record<string, string> = {};
    if (nextDevice === "desktop") params.device = nextDevice;
    if (template) params.template = template;
    setSearchParams(params, { replace });
  }

  const back = () => show(device, null);
  const step = (template: AnyTemplate) => show(device, template, true);

  function customize(template: AnyTemplate) {
    const params = new URLSearchParams({ device });
    // Customizing a template that isn't applied yet starts the editor with it; saving there applies it.
    if (template !== applied) params.set("template", template);
    navigate(`/appearance?${params}`);
  }

  if (isLoading) {
    return (
      <main className="w-full p-5">
        {opened ? <TemplateDetailSkeleton /> : <TemplateGallerySkeleton desktop={device === "desktop"} />}
      </main>
    );
  }

  return (
    <main className="w-full p-5">
      <div key={opened ? "detail" : `grid-${device}`} className="fade-up">
        {opened ? (
          <TemplateDetail
            device={device}
            template={opened}
            applied={applied}
            appliedOther={templateFor(saved, device === "desktop" ? "phone" : "desktop")}
            colors={saved.colors}
            options={saved.options}
            profile={profile}
            banner={saved.banner}
            onBack={back}
            onNavigate={step}
            onApply={(template, alsoOther) => {
              clearError();
              const next = withTemplate(saved, device, template);
              save(alsoOther ? withTemplate(next, device === "desktop" ? "phone" : "desktop", template) : next);
            }}
            onCustomize={customize}
            isSaving={isSaving}
            error={error ? errorMessage(error, "Couldn't change your template. Please try again.") : undefined}
          />
        ) : (
          <TemplateGallery
            device={device}
            onDeviceChange={(next) => show(next, null, true)}
            applied={applied}
            colors={saved.colors}
            options={saved.options}
            profile={profile}
            banner={saved.banner}
            onOpen={(template) => show(device, template)}
          />
        )}
      </div>
    </main>
  );
}
