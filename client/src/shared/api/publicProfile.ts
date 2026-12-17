import { api } from "./axiosInstance";
import type { SavedAppearance } from "./user";
import type { PublicBlock, TileSize } from "./blocks";

/** "featured" shows the link as a big card with its picture. */
export type LinkLayout = "classic" | "featured";

export type PublicLink = {
  id: string;
  title: string;
  url: string;
  /** Missing on older API responses: treat as "classic". */
  layout?: LinkLayout;
  thumbnail?: string;
  size?: TileSize;
  /** A gentle pulse; at most one link per page. */
  highlight?: boolean;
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
  /** Switched-on content blocks (videos, music, galleries, text), in page order. */
  blocks: PublicBlock[];
};

/** Anyone can call this: no auth header. Rejects with a 404 axios error if the username doesn't exist. */
export async function getPublicProfile(username: string): Promise<PublicProfile> {
  const response = await api.get<PublicProfile>(`/users/${encodeURIComponent(username)}`);
  return { ...response.data, links: response.data.links ?? [], blocks: response.data.blocks ?? [] };
}
