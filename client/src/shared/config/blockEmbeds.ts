import type { EmbedMusicData, MusicData, VideoData } from "../api/blocks";

/**
 * Player addresses are built only from the provider and id the server checked,
 * never from a URL typed by the owner, so a block can't load an arbitrary page.
 */
export function videoEmbedSrc({ provider, embedId }: VideoData, autoplay = false) {
  const id = encodeURIComponent(embedId);
  return provider === "youtube"
    ? `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1${autoplay ? "&autoplay=1" : ""}`
    : `https://player.vimeo.com/video/${id}?dnt=1${autoplay ? "&autoplay=1" : ""}`;
}

/** The still shown before a video plays: the saved thumbnail, or YouTube's own. Null when there is none (old Vimeo blocks). */
export function videoThumbnail(data: VideoData): string | null {
  if (data.thumbnail) return data.thumbnail;
  return data.provider === "youtube" ? `https://i.ytimg.com/vi/${encodeURIComponent(data.embedId)}/hqdefault.jpg` : null;
}

export function isEmbedMusic(data: MusicData): data is EmbedMusicData {
  return data.provider !== "file";
}

export function musicEmbedSrc({ provider, embedId }: EmbedMusicData) {
  if (provider === "spotify") {
    const [kind = "", id = ""] = embedId.split("/");
    return `https://open.spotify.com/embed/${encodeURIComponent(kind)}/${encodeURIComponent(id)}?utm_source=orbfolio`;
  }
  return `https://w.soundcloud.com/player/?url=${encodeURIComponent(embedId)}&color=%23f97316&auto_play=false&hide_related=true&show_comments=false&visual=false`;
}

/** Spotify single tracks and episodes use the compact player; the rest need room for a track list. */
export function musicEmbedHeight({ provider, embedId }: EmbedMusicData) {
  if (provider === "soundcloud") return embedId.includes("/sets/") ? 300 : 166;
  return embedId.startsWith("track/") || embedId.startsWith("episode/") ? 152 : 352;
}

export const PROVIDER_NAMES: Record<VideoData["provider"] | MusicData["provider"], string> = {
  youtube: "YouTube",
  vimeo: "Vimeo",
  spotify: "Spotify",
  soundcloud: "SoundCloud",
  file: "Audio file",
};

/** Lets the players run without giving them the page: no top-level navigation, no forms. */
export const EMBED_SANDBOX = "allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox";

/** "3:07" or "1:02:45". */
export function formatDuration(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${rest}` : `${m}:${rest}`;
}

/**
 * A smaller copy of one of our Cloudinary images (auto format and quality). Other URLs come back unchanged.
 * Keeps phones from downloading 1600px photos for a 400px slot.
 */
export function resizedImage(url: string, width: number) {
  const marker = "/image/upload/";
  const at = url.indexOf(marker);
  if (!url.startsWith("https://res.cloudinary.com/") || at === -1) return url;
  return `${url.slice(0, at + marker.length)}f_auto,q_auto,c_limit,w_${width}/${url.slice(at + marker.length)}`;
}

/** srcSet for a Cloudinary image at a few widths. */
export function imageSrcSet(url: string, widths = [320, 640, 960, 1280]) {
  if (!url.startsWith("https://res.cloudinary.com/")) return undefined;
  return widths.map((width) => `${resizedImage(url, width)} ${width}w`).join(", ");
}
