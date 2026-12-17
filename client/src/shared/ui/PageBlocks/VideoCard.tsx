import { useState } from "react";
import { ExternalLink, Play } from "lucide-react";
import type { PublicBlock } from "@/shared/api/blocks";
import { EMBED_SANDBOX, PROVIDER_NAMES, formatDuration, videoEmbedSrc, videoThumbnail } from "@/shared/config/blockEmbeds";

type VideoBlock = Extract<PublicBlock, { type: "video" }>;

type VideoCardProps = {
  block: VideoBlock;
  /** Grid tiles: the video fills the tile instead of keeping 16:9 with a caption under it. */
  fill?: boolean;
};

/**
 * A video as a still with a play button. The player (and its cookies and scripts) loads only after a click.
 * In "linkOut" mode the card opens the video on its own site instead.
 */
export function VideoCard({ block, fill = false }: VideoCardProps) {
  const [playing, setPlaying] = useState(false);
  const { data } = block;
  const provider = PROVIDER_NAMES[data.provider];
  const label = block.title || `${provider} video`;
  const thumbnail = videoThumbnail(data);
  const linkOut = data.mode === "linkOut";

  const still = (
    <>
      {thumbnail ? (
        fill ? (
          // Tiles are taller than 16:9: crop a 16:9 frame (which also hides YouTube's letterbox bars) to cover the tile.
          <span aria-hidden className="absolute left-1/2 top-1/2 aspect-video h-full min-w-full -translate-x-1/2 -translate-y-1/2 overflow-hidden">
            <img src={thumbnail} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
          </span>
        ) : (
          <img src={thumbnail} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
        )
      ) : (
        <span aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,color-mix(in_srgb,var(--pp-accent)_45%,#111),#09090b)]" />
      )}
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
      <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-(--pp-accent) text-(--pp-on-accent) shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-transform duration-200 group-hover:scale-105">
        {linkOut ? <ExternalLink size={20} aria-hidden /> : <Play size={22} className="translate-x-0.5" fill="currentColor" aria-hidden />}
      </span>
      {data.duration ? (
        <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
          {formatDuration(data.duration)}
        </span>
      ) : null}
      {fill && block.title && (
        <span className="absolute bottom-2.5 left-3 right-16 truncate text-left text-sm font-semibold text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.5)]">
          {block.title}
        </span>
      )}
    </>
  );

  const frameClass = `group relative block w-full overflow-hidden bg-black ${fill ? "h-full pb-media-full" : "aspect-video pb-media"}`;

  const media = playing ? (
    <div className={`${frameClass} cursor-default`}>
      <iframe
        src={videoEmbedSrc(data, true)}
        title={label}
        sandbox={EMBED_SANDBOX}
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  ) : linkOut ? (
    <a href={data.url} target="_blank" rel="noopener noreferrer" aria-label={`Watch on ${provider}: ${label}`} className={`${frameClass} focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/40`}>
      {still}
    </a>
  ) : (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Play video: ${label}`}
      className={`${frameClass} focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/40`}
    >
      {still}
    </button>
  );

  if (fill) return <div className="pb-surface h-full overflow-hidden p-0">{media}</div>;

  return (
    <figure className="pb-surface pb-inset">
      {media}
      {block.title && (
        <figcaption className="flex items-center justify-between gap-3 px-1 pt-2.5 text-left">
          <span className="min-w-0 truncate text-base font-bold text-(--pb-heading)">{block.title}</span>
          <span className="shrink-0 text-[13px] text-(--pb-muted)">{provider}</span>
        </figcaption>
      )}
    </figure>
  );
}
