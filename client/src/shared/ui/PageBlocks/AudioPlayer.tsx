import { Loader2, Music2, Pause, Play } from "lucide-react";
import type { PublicBlock } from "@/shared/api/blocks";
import { EMBED_SANDBOX, formatDuration, isEmbedMusic, musicEmbedHeight, musicEmbedSrc, resizedImage } from "@/shared/config/blockEmbeds";
import { seekTrack, toggleTrack, useTrack } from "./audioStore";

type MusicBlock = Extract<PublicBlock, { type: "music" }>;

type AudioPlayerProps = {
  block: MusicBlock;
  /** Grid tiles: fill the tile height. */
  fill?: boolean;
  /** Editorial: a thin line instead of a slider. */
  thin?: boolean;
};

function Cover({ src, className }: { src?: string; className: string }) {
  return src ? (
    <img src={resizedImage(src, 160)} alt="" loading="lazy" decoding="async" className={`${className} object-cover`} />
  ) : (
    <span aria-hidden className={`${className} flex items-center justify-center bg-[color-mix(in_srgb,var(--pp-accent)_14%,transparent)] text-(--pp-accent)`}>
      <Music2 size={20} />
    </span>
  );
}

/** An uploaded track: cover, name, artist, progress and a play button in the accent color. */
function FilePlayer({ block, fill, thin }: AudioPlayerProps & { block: MusicBlock & { data: { provider: "file" } } }) {
  const { data } = block;
  const track = useTrack(block.id);
  const title = block.title || "Untitled track";
  const progress = track.duration > 0 ? (track.time / track.duration) * 100 : 0;

  return (
    <div className={`pb-surface flex items-center gap-3 p-2.5 text-left ${fill ? "h-full" : ""}`}>
      <Cover src={data.cover} className="pb-media h-14 w-14 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold text-(--pb-heading)">{title}</p>
        {data.artist && <p className="truncate text-xs text-(--pb-muted)">{data.artist}</p>}
        <div className="mt-1.5 flex items-center gap-2">
          {thin ? (
            <span className="relative h-px flex-1 bg-(--pb-border)" aria-hidden>
              <span className="absolute inset-y-0 left-0 bg-(--pp-accent)" style={{ width: `${progress}%` }} />
            </span>
          ) : (
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.round(track.duration))}
              step={1}
              value={Math.round(track.time)}
              disabled={!track.active}
              onChange={(event) => seekTrack(block.id, Number(event.target.value))}
              aria-label={`Position in ${title}`}
              aria-valuetext={`${formatDuration(track.time)} of ${formatDuration(track.duration)}`}
              className="pb-range min-w-0 flex-1 disabled:cursor-default disabled:opacity-60"
            />
          )}
          <span className="shrink-0 text-[11px] tabular-nums text-(--pb-muted)">
            {track.active ? `${formatDuration(track.time)} / ${formatDuration(track.duration)}` : "0:00"}
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => toggleTrack(block.id, data.src)}
        aria-label={`${track.playing ? "Pause" : "Play"}: ${title}`}
        aria-pressed={track.playing}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-(--pp-accent) text-white shadow-sm transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/30"
      >
        {track.loading ? (
          <Loader2 size={18} className="animate-spin" aria-hidden />
        ) : track.playing ? (
          <Pause size={18} fill="currentColor" aria-hidden />
        ) : (
          <Play size={18} className="translate-x-px" fill="currentColor" aria-hidden />
        )}
      </button>
    </div>
  );
}

/** Spotify / SoundCloud: their own player, inside a card that matches the template. */
function EmbedPlayer({ block, fill }: AudioPlayerProps) {
  const { data } = block;
  if (!isEmbedMusic(data)) return null;
  const height = fill ? undefined : musicEmbedHeight(data);
  return (
    <div className={`pb-surface pb-inset text-left ${fill ? "flex h-full flex-col" : ""}`}>
      {block.title && <p className="truncate px-2 pb-2 pt-1 text-[15px] font-semibold text-(--pb-heading)">{block.title}</p>}
      <iframe
        src={musicEmbedSrc(data)}
        title={block.title || "Music player"}
        loading="lazy"
        sandbox={EMBED_SANDBOX}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        height={height}
        className={`pb-media w-full border-0 ${fill ? "min-h-0 flex-1" : ""}`}
        style={height ? { height } : undefined}
      />
    </div>
  );
}

export function AudioPlayer(props: AudioPlayerProps) {
  const { data } = props.block;
  if (data.provider === "file") return <FilePlayer {...props} block={props.block as MusicBlock & { data: { provider: "file" } }} />;
  return <EmbedPlayer {...props} />;
}
