import type { CSSProperties, MouseEvent } from "react";
import type { PublicProfile } from "@/shared/api/publicProfile";
import { isPhotoVariant } from "@/shared/config/photoTemplates";
import { optionStyleVars } from "@/shared/config/appearanceOptions";
import { profileThemeStyle, themeForProfile } from "../theme";
import { displayName, profileTemplateId } from "../profileView";
import { BentoProfileLayout } from "./BentoProfileLayout";
import { CenteredProfileLayout } from "./CenteredProfileLayout";
import { DefaultProfileLayout } from "./DefaultProfileLayout";
import { EditorialProfileLayout } from "./EditorialProfileLayout";
import { PhotoProfileLayout } from "./PhotoProfileLayout";
import { SpecialProfileLayout } from "./SpecialProfileLayout";
import { SplitProfileLayout } from "./SplitProfileLayout";

type ProfileTemplateProps = {
  /** Missing while loading: the default layout shows a skeleton. */
  profile?: PublicProfile;
  /** Username from the address, used before the profile arrives. */
  username?: string;
  /** Computer template instead of the phone one. */
  desktop: boolean;
  /** Pick a template instead of the owner's saved one (previews). */
  template?: string;
  onLinkClick?: (event: MouseEvent<HTMLDivElement>) => void;
  style?: CSSProperties;
};

/**
 * A whole public page in the owner's template and colors. Used by the public page and by the editor's live
 * preview, so the preview is the real thing. Layouts size themselves with --pp-vh (falls back to 100dvh),
 * which a preview frame sets to its own height.
 */
export function ProfileTemplate({ profile, username = "", desktop, template: forced, onLinkClick, style }: ProfileTemplateProps) {
  const template = forced ?? profileTemplateId(profile, desktop);
  const name = profile ? displayName(profile) : "";
  const pageStyle = { ...profileThemeStyle(themeForProfile(profile)), ...optionStyleVars(profile?.appearance?.options), ...style };

  const layout =
    !profile ? null
    : template === "split" ? <SplitProfileLayout profile={profile} name={name} />
    : template === "special" ? <SpecialProfileLayout profile={profile} name={name} />
    : template === "bento" ? <BentoProfileLayout profile={profile} name={name} desktop={desktop} />
    : template === "editorial" ? <EditorialProfileLayout profile={profile} name={name} desktop={desktop} />
    : template === "soft" || template === "gradient" || template === "glass" || template === "dusk" ? (
        <CenteredProfileLayout profile={profile} name={name} variant={template} desktop={desktop} />
      )
    : isPhotoVariant(template) ? <PhotoProfileLayout profile={profile} name={name} variant={template} desktop={desktop} />
    : null;

  return (
    <div className="relative min-h-[var(--pp-vh,100dvh)] bg-(--pp-bg)" style={pageStyle} onClickCapture={onLinkClick} onAuxClickCapture={onLinkClick}>
      {layout ?? <DefaultProfileLayout profile={profile} name={name} username={profile?.username ?? username} />}
    </div>
  );
}
