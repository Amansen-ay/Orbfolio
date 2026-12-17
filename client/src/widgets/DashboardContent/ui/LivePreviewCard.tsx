import { LayoutTemplate, Monitor, Palette, Smartphone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { TemplatePreviewPhone } from "@/widgets/AppearanceContent/ui/TemplatePreviewPhone";
import { usePreviewProfile } from "@/widgets/AppearanceContent/model/usePreviewProfile";
import {
  DEFAULT_COLORS,
  DEFAULT_DESKTOP_TEMPLATE,
  DESKTOP_TEMPLATES,
  PHONE_TEMPLATES,
} from "@/widgets/AppearanceContent/model/templates";
import type { SavedAppearance } from "@/shared/api/user";
import { Panel } from "./Panel";
import { buttonSecondary } from "./buttonStyles";

/**
 * The dashboard's phone preview. It uses the same preview as the Appearance page, with the
 * saved phone template and colors, so both always look the same.
 */
export function LivePreviewCard() {
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const profile = usePreviewProfile();

  const appearance: SavedAppearance | undefined = user?.appearance;
  const template = appearance?.template ?? "default";
  const colors = appearance?.colors ?? DEFAULT_COLORS;
  const phoneName = PHONE_TEMPLATES.find((item) => item.id === template)?.name;
  const desktopTemplate = appearance?.desktopTemplate ?? DEFAULT_DESKTOP_TEMPLATE;
  const desktopName = DESKTOP_TEMPLATES.find((item) => item.id === desktopTemplate)?.name;
  const sameOnBoth = template === desktopTemplate;

  return (
    <Panel
      title="Live preview"
      description="What visitors see on a phone"
      action={
        <button type="button" onClick={() => navigate("/appearance")} className={buttonSecondary}>
          <Palette size={14} aria-hidden />
          Customize
        </button>
      }
    >
      {/* Phones and computers can use different templates: show both so the public page is no surprise */}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-zinc-200 bg-zinc-200 text-xs">
        <div className="min-w-0 bg-white px-3 py-2">
          <dt className="flex items-center gap-1 text-zinc-500">
            <Smartphone size={12} aria-hidden />
            Phone
          </dt>
          <dd className="mt-0.5 truncate font-medium text-zinc-900">{phoneName ?? "—"}</dd>
        </div>
        <div className="min-w-0 bg-white px-3 py-2">
          <dt className="flex items-center gap-1 text-zinc-500">
            <Monitor size={12} aria-hidden />
            Desktop
          </dt>
          <dd className="mt-0.5 truncate font-medium text-zinc-900">{sameOnBoth ? "Same as phone" : (desktopName ?? "—")}</dd>
        </div>
      </dl>

      <div className="mt-4 flex justify-center rounded-lg bg-zinc-50 py-6">
        {user ? (
          <TemplatePreviewPhone template={template} colors={colors} options={appearance?.options} profile={profile} size="lg" links="own" />
        ) : (
          // Without the account loaded the preview would fall back to sample data, so show a placeholder.
          <div className="h-[507px] w-[240px] animate-pulse rounded-[40px] bg-zinc-200" aria-label="Loading preview" />
        )}
      </div>

      <button type="button" onClick={() => navigate("/templates")} className={`${buttonSecondary} mt-4 w-full`}>
        <LayoutTemplate size={14} aria-hidden />
        Change template
      </button>
    </Panel>
  );
}
