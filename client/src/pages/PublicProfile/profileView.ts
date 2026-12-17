import type { PublicProfile } from "@/shared/api/publicProfile";

/** What the owner chose to hide in Customize > Content, removed before any layout sees it. */
export function withHiddenFieldsRemoved(profile: PublicProfile): PublicProfile {
  const options = profile.appearance?.options;
  if (!options) return profile;
  return {
    ...profile,
    bio: options.showBio === false ? undefined : profile.bio,
    state: options.showLocation === false ? undefined : profile.state,
    country: options.showLocation === false ? undefined : profile.country,
  };
}

export function displayName(profile: PublicProfile) {
  return profile.displayName?.trim() || [profile.firstName, profile.lastName].filter(Boolean).join(" ");
}

/** The template id for this device: the owner's saved choice, or the built-in look. */
export function profileTemplateId(profile: PublicProfile | undefined, desktop: boolean) {
  return desktop ? (profile?.appearance?.desktopTemplate ?? "classic") : (profile?.appearance?.template ?? "default");
}
