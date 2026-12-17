import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CustomizeSkeleton } from "./ui/PageSkeletons";
import { CustomizeView } from "./ui/CustomizeView";
import { DEFAULT_COLORS } from "./model/templates";
import type { Device } from "./model/devices";
import {
  cleanOptions,
  deviceFromParam,
  sameAppearance,
  sameColors,
  sameOptions,
  savedAppearance,
  templateFor,
  templateFromParam,
  withTemplate,
  type Appearance,
} from "./model/appearanceState";
import { usePreviewProfile } from "./model/usePreviewProfile";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { useUpdateAppearance } from "@/shared/hooks/useUpdateAppearance";
import { errorMessage } from "@/shared/api/errorMessage";
import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";

/**
 * The Appearance page: customize the template your page uses (?device=desktop for the computer one).
 * Changes stay in a draft until you press Save. ?template= (from the Templates page) starts the draft
 * with another template, which Save then applies.
 */
export function AppearanceContent() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const device = deviceFromParam(searchParams.get("device"));
  const pickedTemplate = templateFromParam(searchParams.get("template"), device);

  const { data: user, isLoading } = useCurrentUser();
  const saved = savedAppearance(user?.appearance);
  const profile = usePreviewProfile();
  const { mutate: save, isPending: isSaving, error, reset: clearError } = useUpdateAppearance();

  const [draft, setDraft] = useState<Appearance | null>(null);
  /** Which unsaved-changes question is open, if any. */
  const [confirming, setConfirming] = useState<"discard" | "leave" | null>(null);
  /** Where "Leave without saving" goes. */
  const [leaveTo, setLeaveTo] = useState("/templates");

  const start = pickedTemplate ? withTemplate(saved, device, pickedTemplate) : saved;
  const editing = draft ?? start;
  const isDirty = !sameAppearance(editing, saved);

  function setParams(nextDevice: Device) {
    setSearchParams(nextDevice === "desktop" ? { device: nextDevice } : {}, { replace: true });
  }

  function changeDevice(next: Device) {
    clearError();
    // Keep the draft (it holds both templates) so switching devices loses nothing.
    setDraft(editing);
    setParams(next);
  }

  function discard() {
    setConfirming(null);
    clearError();
    setDraft(null);
    setParams(device);
  }

  function leave(to: string) {
    if (isDirty) {
      setLeaveTo(to);
      setConfirming("leave");
      return;
    }
    navigate(to);
  }

  if (isLoading) {
    return (
      <main className="w-full p-5">
        <CustomizeSkeleton />
      </main>
    );
  }

  return (
    <main className="w-full p-5">
      <div>
        <CustomizeView
          device={device}
          onDeviceChange={changeDevice}
          template={templateFor(editing, device)}
          isNewTemplate={templateFor(editing, device) !== templateFor(saved, device)}
          colors={editing.colors}
          options={editing.options}
          profile={profile}
          banner={editing.banner}
          onBannerChange={(url) => setDraft({ ...editing, banner: url })}
          onColorsChange={(colors) => setDraft({ ...editing, colors })}
          onOptionsChange={(patch) => setDraft({ ...editing, options: cleanOptions({ ...editing.options, ...patch }) })}
          onReset={() => setDraft({ ...editing, colors: DEFAULT_COLORS, options: {} })}
          canReset={!sameColors(editing.colors, DEFAULT_COLORS) || !sameOptions(editing.options, {})}
          isDirty={isDirty}
          isSaving={isSaving}
          error={error ? errorMessage(error, "Couldn't save your changes. Please try again.") : undefined}
          onSave={() =>
            save(
              { ...editing, options: cleanOptions(editing.options) },
              {
                onSuccess: () => {
                  setDraft(null);
                  setParams(device);
                },
              }
            )
          }
          onDiscard={() => (isDirty ? setConfirming("discard") : discard())}
          onChangeTemplate={() => leave(device === "desktop" ? "/templates?device=desktop" : "/templates")}
          onOpenLayout={() => leave("/appearance/layout")}
        />

        <ConfirmDialog
          open={confirming === "discard"}
          tone="danger"
          title="Discard your changes?"
          description="Everything you changed since your last save will be lost. Your live page stays as it is."
          confirmLabel="Discard changes"
          cancelLabel="Keep editing"
          onConfirm={discard}
          onCancel={() => setConfirming(null)}
        />
        <ConfirmDialog
          open={confirming === "leave"}
          title="Leave without saving?"
          description="You have unsaved changes. Save them first, or leave and lose them."
          confirmLabel="Leave without saving"
          cancelLabel="Keep editing"
          onConfirm={() => {
            setConfirming(null);
            navigate(leaveTo);
          }}
          onCancel={() => setConfirming(null)}
        />
      </div>
    </main>
  );
}
