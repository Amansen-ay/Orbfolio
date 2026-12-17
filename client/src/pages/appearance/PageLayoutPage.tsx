import { PageLayoutContent } from "@/widgets/PageLayoutContent/PageLayoutContent";
import type { RenderPreview } from "@/widgets/PageLayoutContent/ui/LivePreview";
import { ProfileTemplate } from "@/pages/PublicProfile/ui/ProfileTemplate";
import { withHiddenFieldsRemoved } from "@/pages/PublicProfile/profileView";

/** The live preview draws the real public page, so it always matches what visitors see. */
const renderPreview: RenderPreview = (profile, device) => (
  <ProfileTemplate profile={withHiddenFieldsRemoved(profile)} desktop={device === "desktop"} />
);

// Rendered inside AppLayout, which provides the sidebar and top bar.
export function PageLayoutPage() {
  return <PageLayoutContent renderPreview={renderPreview} />;
}
