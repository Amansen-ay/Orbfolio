import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { useCurrentLinks } from "@/shared/hooks/useCurrentLinks";
import type { PreviewProfile } from "../ui/TemplatePreviewPhone";

type ServerLink = { title: string; url: string; isActive: boolean };

/** The signed-in user's profile and published links, in their order, for the template previews. */
export function usePreviewProfile(): PreviewProfile {
  const { data: user } = useCurrentUser();
  const { data: links } = useCurrentLinks();

  const name = user?.displayName || [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const location = [user?.state, user?.country].filter(Boolean).join(", ");

  return {
    name,
    username: user?.username,
    bio: user?.bio,
    avatar: user?.avatar,
    location,
    links: ((links ?? []) as ServerLink[])
      .filter((link) => link.isActive)
      .map((link) => ({ title: link.title, url: link.url })),
  };
}
