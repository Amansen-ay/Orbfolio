import { useState, type ReactNode } from "react";
import { ArrowUpRight, ExternalLink, Images, Loader2, Music2, Pause, Play } from "lucide-react";
import type { PublicBlock } from "@/shared/api/blocks";
import type { PublicLink } from "@/shared/api/publicProfile";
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
import { displayHost, safeHref } from "@/shared/config/linkHref";
import { toggleTrack, useTrack } from "./audioStore";
import { Lightbox } from "./Lightbox";
import { MediaModal } from "./MediaModal";

type BlockOf<T extends PublicBlock["type"]> = Extract<PublicBlock, { type: T }>;

/**
 * A card in a side-by-side section: the template's surface, a 16:9 picture on top, then a title and one line
 * of detail. Every kind of item uses the same shape so the row reads as one set.
 */
const CARD =
  "pb-surface pp-press group flex h-full w-full flex-col p-2 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/30";
const MEDIA = "relative block aspect-video w-full overflow-hidden rounded-[max(4px,calc(var(--pb-radius)-8px))] bg-[color-mix(in_srgb,var(--pb-text)_8%,transparent)]";

function CardText({ title, detail }: { title: string; detail?: string }) {
  return (
    <span className="block min-w-0 px-1 pb-0.5 pt-2.5">
      <span className="block truncate text-[15px] font-semibold leading-5 text-(--pb-heading)">{title}</span>
      {detail && <span className="block truncate text-[13px] leading-5 text-(--pb-muted)">{detail}</span>}
    </span>
  );
}

/** A round button over the picture: play, pause or open. */
function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm">
      {children}
    </span>
  );
}

function Picture({ src }: { src: string }) {
  return <img src={src} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />;
}

/** A link: its picture, or its site icon on a soft panel. */
export function LinkCard({ link, icon }: { link: PublicLink; icon?: ReactNode }) {
  const href = safeHref(link.url);
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${CARD} ${link.highlight ? "pp-highlight" : ""}`}>
      <span className={MEDIA}>
        {link.thumbnail ? (
          <Picture src={resizedImage(link.thumbnail, 480)} />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-black/5 bg-white text-zinc-900 shadow-sm [&_img]:!h-7 [&_img]:!w-7 [&_svg]:h-7 [&_svg]:w-7">
              {icon ?? <span className="text-lg font-bold uppercase">{displayHost(link.url).charAt(0)}</span>}
            </span>
          </span>
        )}
        <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-zinc-900 shadow-sm">
          <ArrowUpRight size={15} aria-hidden />
        </span>
      </span>
      <CardText title={link.title} detail={displayHost(link.url)} />
    </a>
  );
}

/** A video: its still with the length; plays in the viewer, or opens on its site in link-out mode. */
export function VideoCardSmall({ block }: { block: BlockOf<"video"> }) {
  const [open, setOpen] = useState(false);
  const { data } = block;
  const provider = PROVIDER_NAMES[data.provider];
  const title = block.title || `${provider} video`;
  const detail = [provider, data.duration ? formatDuration(data.duration) : null].filter(Boolean).join(" · ");
  const still = videoThumbnail(data);
  const linkOut = data.mode === "linkOut";
  const body = (
    <>
      <span className={MEDIA}>
        {still && <Picture src={still} />}
        <Badge>{linkOut ? <ExternalLink size={17} aria-hidden /> : <Play size={18} className="translate-x-px" fill="currentColor" aria-hidden />}</Badge>
      </span>
      <CardText title={title} detail={detail} />
    </>
  );
  if (linkOut) {
    return (
      <a href={data.url} target="_blank" rel="noopener noreferrer" aria-label={`Watch on ${provider}: ${title}`} className={CARD}>
        {body}
      </a>
    );
  }
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`Play video: ${title}`} aria-haspopup="dialog" className={CARD}>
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
    </>
  );
}

/** Photos: the first one, and how many; opens the full-screen viewer. */
export function ImageCard({ block }: { block: BlockOf<"gallery"> }) {
  const [open, setOpen] = useState<number | null>(null);
  const { images, caption, link } = block.data;
  const count = images.length === 1 ? "1 photo" : `${images.length} photos`;
  const title = block.title || caption || (images.length === 1 ? "Photo" : "Photos");
  return (
    <>
      <button type="button" onClick={() => setOpen(0)} aria-label={`Open ${count}: ${title}`} aria-haspopup="dialog" className={CARD}>
        <span className={MEDIA}>
          {images[0] ? <Picture src={resizedImage(images[0].url, 480)} /> : <Badge><Images size={17} aria-hidden /></Badge>}
        </span>
        <CardText title={title} detail={block.title && caption ? `${count} · ${caption}` : count} />
      </button>
      {open !== null && (
        <Lightbox
          images={images}
          index={open}
          link={link ? safeHref(link) : undefined}
          onClose={() => setOpen(null)}
          onMove={(step) => setOpen((current) => ((current ?? 0) + step + images.length) % images.length)}
        />
      )}
    </>
  );
}

/** A track: cover and artist. Uploaded files play right here; Spotify and SoundCloud open their player. */
export function AudioCard({ block }: { block: BlockOf<"music"> }) {
  const [open, setOpen] = useState(false);
  const { data } = block;
  const track = useTrack(block.id);
  const title = block.title || (data.provider === "file" ? "Untitled track" : PROVIDER_NAMES[data.provider]);
  const source = data.provider === "file" ? null : PROVIDER_NAMES[data.provider];
  const detail = [data.artist, source].filter(Boolean).join(" · ") || undefined;
  const embed = isEmbedMusic(data);
  const icon = track.loading ? (
    <Loader2 size={18} className="animate-spin" aria-hidden />
  ) : track.playing ? (
    <Pause size={18} fill="currentColor" aria-hidden />
  ) : (
    <Play size={18} className="translate-x-px" fill="currentColor" aria-hidden />
  );
  return (
    <>
      <button
        type="button"
        onClick={() => (isEmbedMusic(data) ? setOpen(true) : toggleTrack(block.id, data.src))}
        aria-label={`${track.playing ? "Pause" : "Play"}: ${title}`}
        aria-haspopup={embed ? "dialog" : undefined}
        className={CARD}
      >
        <span className={MEDIA}>
          {data.cover ? <Picture src={resizedImage(data.cover, 480)} /> : <span className="absolute inset-0 flex items-center justify-center text-(--pb-muted)"><Music2 size={26} aria-hidden /></span>}
          <Badge>{icon}</Badge>
        </span>
        <CardText title={title} detail={detail} />
      </button>
      {open && isEmbedMusic(data) && (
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
    </>
  );
}

/** A short note: heading and text on the surface, as tall as its neighbours, clipped with "…". */
export function NoteCard({ block }: { block: BlockOf<"text"> }) {
  const { heading, body } = block.data;
  return (
    <div className="pb-surface flex h-full w-full flex-col p-4 text-left">
      {heading && <p className="truncate text-[15px] font-semibold leading-5 text-(--pb-heading)">{heading}</p>}
      <p className={`line-clamp-6 whitespace-pre-line break-words text-sm leading-[1.55] text-(--pb-text) ${heading ? "mt-1" : ""}`}>{body}</p>
    </div>
  );
}
