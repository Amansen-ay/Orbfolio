import { useState, type ReactNode } from "react";
import { ExternalLink, Images, Loader2, Music2, Pause, Play } from "lucide-react";
import type { PublicBlock } from "@/shared/api/blocks";
import {
  EMBED_SANDBOX,
  PROVIDER_NAMES,
  formatDuration,
  isEmbedMusic,
  musicEmbedHeight,
  musicEmbedSrc,
  resizedImage,
  videoEmbedSrc,
  videoThumbnail,
} from "@/shared/config/blockEmbeds";
import { safeHref } from "@/shared/config/linkHref";
import { toggleTrack, useTrack } from "./audioStore";
import { Lightbox } from "./Lightbox";
import { MediaModal } from "./MediaModal";

type BlockOf<T extends PublicBlock["type"]> = Extract<PublicBlock, { type: T }>;

/** 64px tall with 8px inside on every side, so the thumbnail never touches the row's edge. */
const ROW =
  "pb-surface pp-press group relative flex h-16 w-full items-center gap-3 overflow-hidden p-2 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/30";

/** Thumbnails: 80×48 with 8px corners. */
const THUMB_SIZE = "h-12 w-20";
const THUMB_RADIUS = "rounded-lg";

type RowBodyProps = {
  thumb: ReactNode;
  title: string;
  subtitle?: string;
  icon: ReactNode;
};

/** Thumbnail, one-line title and source, and an icon on the right. */
function RowBody({ thumb, title, subtitle, icon }: RowBodyProps) {
  return (
    <>
      {thumb}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold leading-5 text-(--pb-heading)">{title}</span>
        {subtitle && <span className="block truncate text-[13px] leading-5 text-(--pb-muted)">{subtitle}</span>}
      </span>
      {/* 20px icon in a 36px circle, tinted from the surface's own text color. */}
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--pb-text)_10%,transparent)] text-(--pb-text)">
        {icon}
      </span>
    </>
  );
}

function Placeholder({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span aria-hidden className={`${className} ${THUMB_RADIUS} flex shrink-0 items-center justify-center bg-[color-mix(in_srgb,var(--pb-text)_10%,transparent)] text-(--pb-text)`}>
      {children}
    </span>
  );
}

/** A video as a row: 16:9 still, title, "YouTube · 12:48". Plays in a viewer, or opens on its site in linkOut mode. */
export function CompactVideo({ block, fill = false }: { block: BlockOf<"video">; fill?: boolean }) {
  const [open, setOpen] = useState(false);
  const { data } = block;
  const provider = PROVIDER_NAMES[data.provider];
  const title = block.title || `${provider} video`;
  const subtitle = [provider, data.duration ? formatDuration(data.duration) : null].filter(Boolean).join(" · ");
  const still = videoThumbnail(data);
  const linkOut = data.mode === "linkOut";
  const thumb = still ? (
    <img src={still} alt="" loading="lazy" decoding="async" className={`${THUMB_SIZE} shrink-0 bg-black/10 object-cover ${THUMB_RADIUS}`} />
  ) : (
    <Placeholder className={THUMB_SIZE}>
      <Play size={20} fill="currentColor" />
    </Placeholder>
  );
  const body = (
    <RowBody
      thumb={thumb}
      title={title}
      subtitle={subtitle}
      icon={linkOut ? <ExternalLink size={20} aria-hidden /> : <Play size={20} className="translate-x-px" fill="currentColor" aria-hidden />}
    />
  );
  const wrap = fill ? "flex h-full items-center" : "";

  if (linkOut) {
    return (
      <div className={wrap}>
        <a href={data.url} target="_blank" rel="noopener noreferrer" aria-label={`Watch on ${provider}: ${title}`} className={ROW}>
          {body}
        </a>
      </div>
    );
  }

  return (
    <div className={wrap}>
      <button type="button" onClick={() => setOpen(true)} aria-label={`Play video: ${title}`} aria-haspopup="dialog" className={ROW}>
        {body}
      </button>
      {open && (
        <MediaModal label={title} onClose={() => setOpen(false)}>
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-2xl">
            <iframe
              src={videoEmbedSrc(data, true)}
              title={title}
              sandbox={EMBED_SANDBOX}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>
        </MediaModal>
      )}
    </div>
  );
}

/** Photos as a row: square thumbnail and a count. Opens the full-screen viewer. */
export function CompactImage({ block, fill = false }: { block: BlockOf<"gallery">; fill?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const { images, caption, link } = block.data;
  const first = images[0];
  const count = images.length === 1 ? "1 photo" : `${images.length} photos`;
  const title = block.title || caption || (images.length === 1 ? "Photo" : "Photos");
  const subtitle = block.title && caption ? `${count} · ${caption}` : count;
  const href = link ? safeHref(link) : undefined;
  const thumb = first ? (
    <span className={`relative ${THUMB_SIZE} shrink-0 overflow-hidden bg-black/5 ${THUMB_RADIUS}`}>
      <img src={resizedImage(first.url, 160)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
    </span>
  ) : (
    <Placeholder className={THUMB_SIZE}>
      <Images size={20} />
    </Placeholder>
  );

  return (
    <div className={fill ? "flex h-full items-center" : ""}>
      <button type="button" onClick={() => setOpen(0)} aria-label={`Open ${count}: ${title}`} aria-haspopup="dialog" className={ROW}>
        <RowBody thumb={thumb} title={title} subtitle={subtitle} icon={<Images size={20} aria-hidden />} />
      </button>
      {open !== null && (
        <Lightbox
          images={images}
          index={open}
          link={href}
          onClose={() => setOpen(null)}
          onMove={(step) => setOpen((current) => ((current ?? 0) + step + images.length) % images.length)}
        />
      )}
    </div>
  );
}

/**
 * A track as a row: cover, title, artist. Uploaded files play right here with a thin progress line along the
 * bottom; Spotify and SoundCloud open their own player in a viewer (their players can't be controlled from here).
 */
export function CompactAudio({ block, fill = false }: { block: BlockOf<"music">; fill?: boolean }) {
  const [open, setOpen] = useState(false);
  const { data } = block;
  const track = useTrack(block.id);
  const title = block.title || (data.provider === "file" ? "Untitled track" : PROVIDER_NAMES[data.provider]);
  const source = data.provider === "file" ? null : PROVIDER_NAMES[data.provider];
  const subtitle =
    track.active && track.duration > 0
      ? `${formatDuration(track.time)} / ${formatDuration(track.duration)}`
      : [data.artist, source].filter(Boolean).join(" · ") || undefined;
  const progress = track.duration > 0 ? (track.time / track.duration) * 100 : 0;
  const thumb = data.cover ? (
    <img src={resizedImage(data.cover, 160)} alt="" loading="lazy" decoding="async" className={`${THUMB_SIZE} shrink-0 object-cover ${THUMB_RADIUS}`} />
  ) : (
    <Placeholder className={THUMB_SIZE}>
      <Music2 size={20} />
    </Placeholder>
  );
  const wrap = fill ? "flex h-full items-center" : "";

  if (isEmbedMusic(data)) {
    return (
      <div className={wrap}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`Play: ${title}`} aria-haspopup="dialog" className={ROW}>
          <RowBody thumb={thumb} title={title} subtitle={subtitle} icon={<Play size={20} className="translate-x-px" fill="currentColor" aria-hidden />} />
        </button>
        {open && (
          <MediaModal label={title} size="audio" onClose={() => setOpen(false)}>
            <iframe
              src={musicEmbedSrc(data)}
              title={title}
              sandbox={EMBED_SANDBOX}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              height={musicEmbedHeight(data)}
              className="w-full rounded-xl border-0 bg-black/20"
              style={{ height: musicEmbedHeight(data) }}
            />
          </MediaModal>
        )}
      </div>
    );
  }

  const icon = track.loading ? (
    <Loader2 size={20} className="animate-spin" aria-hidden />
  ) : track.playing ? (
    <Pause size={20} fill="currentColor" aria-hidden />
  ) : (
    <Play size={20} className="translate-x-px" fill="currentColor" aria-hidden />
  );

  return (
    <div className={wrap}>
      <button
        type="button"
        onClick={() => toggleTrack(block.id, data.src)}
        aria-label={`${track.playing ? "Pause" : "Play"}: ${title}`}
        aria-pressed={track.playing}
        className={ROW}
      >
        <RowBody thumb={thumb} title={title} subtitle={subtitle} icon={icon} />
        {track.active && (
          <span
            role="progressbar"
            aria-label={`Position in ${title}`}
            aria-valuemin={0}
            aria-valuemax={Math.round(track.duration)}
            aria-valuenow={Math.round(track.time)}
            className="absolute inset-x-0 bottom-0 h-[3px] bg-[color-mix(in_srgb,var(--pb-text)_18%,transparent)]"
          >
            <span className="block h-full bg-(--pb-text) transition-[width] duration-200 ease-linear" style={{ width: `${progress}%` }} />
          </span>
        )}
      </button>
    </div>
  );
}
