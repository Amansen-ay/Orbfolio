import { Palette } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { TemplatePreviewPhone } from "@/widgets/AppearanceContent/ui/TemplatePreviewPhone";
import { usePreviewProfile } from "@/widgets/AppearanceContent/model/usePreviewProfile";
import { DEFAULT_COLORS, PHONE_TEMPLATES } from "@/widgets/AppearanceContent/model/templates";
import type { SavedAppearance } from "@/shared/api/user";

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
  const templateName = PHONE_TEMPLATES.find((item) => item.id === template)?.name;

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-zinc-900">Live Preview</h2>
        {templateName && (
          <span className="truncate rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-600">
            {templateName}
          </span>
        )}
      </div>

      <div className="mt-5 flex justify-center">
        <TemplatePreviewPhone template={template} colors={colors} options={appearance?.options} profile={profile} size="lg" />
      </div>

      <button
        onClick={() => navigate("/appearance")}
        className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-orange-300 text-sm font-semibold text-orange-500 transition hover:bg-orange-50"
      >
        <Palette size={16} />
        Customize Appearance
      </button>
    </section>
  );
}
