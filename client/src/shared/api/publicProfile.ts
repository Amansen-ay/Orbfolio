import { api } from "./axiosInstance";
import type { SavedAppearance } from "./user";

export type PublicLink = {
  id: string;
  title: string;
  url: string;
};

export type PublicProfile = {
  firstName: string;
  lastName: string;
  username?: string;
  displayName?: string;
  bio?: string;
  avatar?: string;
  country?: string;
  state?: string;
  /** The owner's saved template and colors. Missing for accounts that never saved one. */
  appearance?: SavedAppearance;
  links: PublicLink[];
};

/** Anyone can call this: no auth header. Rejects with a 404 axios error if the username doesn't exist. */
export async function getPublicProfile(username: string): Promise<PublicProfile> {
  const response = await api.get<PublicProfile>(`/users/${encodeURIComponent(username)}`);
  return { ...response.data, links: response.data.links ?? [] };
}
