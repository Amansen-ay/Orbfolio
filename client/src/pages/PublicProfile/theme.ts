import type { PublicProfile } from "@/shared/api/publicProfile";
import { DEFAULT_PROFILE_THEME, themeFromAppearance, type ProfileTheme } from "@/shared/config/profileTheme";

export { DEFAULT_PROFILE_THEME, profileThemeStyle, themeFromAppearance, type ProfileTheme } from "@/shared/config/profileTheme";

/** The theme for a loaded profile: its saved Appearance colors, or the default look. */
export function themeForProfile(profile: PublicProfile | undefined): ProfileTheme {
  return profile?.appearance ? themeFromAppearance(profile.appearance.colors) : DEFAULT_PROFILE_THEME;
}
