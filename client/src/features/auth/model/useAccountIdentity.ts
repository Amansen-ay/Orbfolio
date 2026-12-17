import { useCurrentUser } from "@/shared/hooks/useCurrentUser";
import { useAuth } from "./AuthContext";

export type AccountIdentity = {
  /** Display name, or first + last name. Empty when unknown. */
  name: string;
  /** Up to two letters, e.g. "AR". Empty when the name is unknown. */
  initials: string;
  username?: string;
  avatar?: string;
  /** True while the profile is still on its way and nothing is known yet. */
  loading: boolean;
};

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0]![0]! + parts[parts.length - 1]![0]! : (parts[0] ?? "").slice(0, 1);
  return letters.toUpperCase();
}

/**
 * Who is signed in, for avatars and the account menu. Uses the loaded profile, and until it arrives (or when
 * it can't load, e.g. offline) the name saved at sign-in, so the avatar never falls back to "?".
 */
export function useAccountIdentity(): AccountIdentity {
  const { data, isPending, fetchStatus } = useCurrentUser();
  const { user } = useAuth();
  const name =
    (data?.displayName as string | undefined) ||
    [data?.firstName, data?.lastName].filter(Boolean).join(" ") ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  return {
    name,
    initials: name ? initialsOf(name) : "",
    username: data?.username,
    avatar: data?.avatar,
    loading: !name && isPending && fetchStatus === "fetching",
  };
}
