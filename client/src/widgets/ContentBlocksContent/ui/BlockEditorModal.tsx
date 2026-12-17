import { useRef, useState } from "react";
import { Info, Loader2, Sparkles } from "lucide-react";
import { Modal } from "@/shared/ui/Modal";
import {
  MAX_ARTIST,
  MAX_BLOCK_TITLE,
  MAX_CAPTION,
  MAX_HEADER_TEXT,
  MAX_TEXT_BODY,
  MAX_TEXT_HEADING,
  previewUrl,
  type Block,
  type BlockInput,
  type BlockType,
  type GalleryImage,
  type BlockLayout,
  type ImageFit,
  type ImageRatio,
  type SectionArrangement,
  type UrlPreview,
  type VideoMode,
} from "@/shared/api/blocks";
import { errorMessage } from "@/shared/api/errorMessage";
import { formatDuration } from "@/shared/config/blockEmbeds";
import { useAddBlock, useUpdateBlock } from "@/shared/hooks/useBlocks";
import { blockTypeInfo } from "../model/blockTypes";
import { GalleryField } from "./GalleryField";
import { AudioFileField, Choice, PictureField, TextField } from "./EditorFields";
import { SectionItemsField } from "./SectionItemsField";
import type { SectionChoice } from "../model/sectionChoice";

type BlockEditorModalProps = {
  type: BlockType;
  /** Leave out to add a new block. */
  block?: Block;
  onClose: () => void;
  /** Called with a newly added block (not on edits). */
  onAdded?: (block: Block) => void;
  /** Featured items elsewhere on the page, for the "1–2 featured items" tip. */
  otherFeatured?: number;
  /** How a new block starts out: the page's first video starts featured when nothing else is. */
  defaultLayout?: BlockLayout;
  /** Sections: the page's items to choose from, and the ones in this section now. Leave out to hide the checklist. */
  sectionChoices?: SectionChoice[];
  sectionItems?: string[];
  /** Sections: after saving, move the chosen items under the section. */
  onSectionSaved?: (section: Block, itemKeys: string[]) => void;
};

/** Pages read best with one or two big items; the rest stay compact. */
const FEATURED_TIP_AT = 2;

const URL_HINTS: Record<"video" | "music", { placeholder: string; hint: string }> = {
  video: { placeholder: "https://youtube.com/watch?v=…", hint: "YouTube (videos and Shorts) or Vimeo. The title and picture fill in by themselves." },
  music: { placeholder: "https://open.spotify.com/track/…", hint: "A Spotify track, album, playlist, artist or podcast, or a SoundCloud track or set." },
};

type Draft = {
  title: string;
  url: string;
  thumbnail?: string;
  duration?: number;
  mode: VideoMode;
  source: "link" | "file";
  src?: string;
  artist: string;
  cover?: string;
  images: GalleryImage[];
  ratio: ImageRatio;
  fit: ImageFit;
  layout: BlockLayout;
  caption: string;
  link: string;
  heading: string;
  body: string;
  text: string;
  arrange: SectionArrangement;
};

function initialDraft(block?: Block, defaultLayout: BlockLayout = "compact"): Draft {
  const draft: Draft = {
    title: block?.title ?? "",
    url: "",
    mode: "embed",
    source: "link",
    artist: "",
    images: [],
    ratio: "1:1",
    fit: "fill",
    layout: block ? (block.layout ?? "compact") : defaultLayout,
    caption: "",
    link: "",
    heading: "",
    body: "",
    text: "",
    arrange: "stack",
  };
  if (!block) return draft;
  switch (block.type) {
    case "video":
      return { ...draft, url: block.data.url, thumbnail: block.data.thumbnail, duration: block.data.duration, mode: block.data.mode ?? "embed" };
    case "music":
      return block.data.provider === "file"
        ? { ...draft, source: "file", src: block.data.src, artist: block.data.artist ?? "", cover: block.data.cover }
        : { ...draft, url: block.data.url, artist: block.data.artist ?? "", cover: block.data.cover };
    case "gallery":
      return { ...draft, images: block.data.images, ratio: block.data.ratio ?? "1:1", fit: block.data.fit ?? "fill", caption: block.data.caption ?? "", link: block.data.link ?? "" };
    case "text":
      return { ...draft, heading: block.data.heading ?? "", body: block.data.body };
    case "header":
      return { ...draft, text: block.data.text, arrange: block.data.arrange === "carousel" ? "carousel" : "stack" };
  }
}

const looksLikeUrl = (value: string) => /^(https?:\/\/)?[^\s/]+\.[^\s]{2,}/i.test(value.trim());

/** Add or edit one block. The fields depend on the block type; pasted links fill in their title and picture. */
export function BlockEditorModal({
  type,
  block,
  onClose,
  onAdded,
  otherFeatured = 0,
  defaultLayout,
  sectionChoices,
  sectionItems = [],
  onSectionSaved,
}: BlockEditorModalProps) {
  const info = blockTypeInfo(type);
  const isEdit = Boolean(block);
  const [draft, setDraft] = useState<Draft>(() => initialDraft(block, defaultLayout));
  const [uploading, setUploading] = useState(false);
  const [picked, setPicked] = useState<string[]>(sectionItems);
  const [fieldError, setFieldError] = useState("");
  const [closing, setClosing] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [detected, setDetected] = useState<UrlPreview | null>(null);
  /** The title came from the pasted link, so a new link may replace it. */
  const titleIsAuto = useRef(!block?.title);
  const artistIsAuto = useRef(!(block?.type === "music" && block.data.artist));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latestUrl = useRef("");

  const add = useAddBlock();
  const update = useUpdateBlock();
  const saving = add.isPending || update.isPending;
  const mutationError = add.error ?? update.error;

  function patch(next: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...next }));
    setFieldError("");
    add.reset();
    update.reset();
  }

  /** Looks the link up shortly after typing stops, then fills in what the owner hasn't set. */
  function changeUrl(url: string) {
    patch({ url });
    clearTimeout(timer.current);
    latestUrl.current = url;
    if (!looksLikeUrl(url)) {
      setDetected(null);
      return;
    }
    timer.current = setTimeout(async () => {
      setDetecting(true);
      try {
        const found = await previewUrl(url.trim());
        if (latestUrl.current !== url) return;
        setDetected(found);
        if (found.kind !== type) return;
        setDraft((current) => ({
          ...current,
          title: titleIsAuto.current && found.title ? found.title.slice(0, MAX_BLOCK_TITLE) : current.title,
          artist: artistIsAuto.current && found.artist && type === "music" ? found.artist.slice(0, MAX_ARTIST) : current.artist,
          ...(type === "video" && { thumbnail: found.thumbnail, duration: found.duration }),
          ...(type === "music" && found.thumbnail && { cover: found.thumbnail }),
        }));
      } catch {
        if (latestUrl.current === url) setDetected(null);
      } finally {
        if (latestUrl.current === url) setDetecting(false);
      }
    }, 600);
  }

  function input(): BlockInput | string {
    const title = draft.title.trim();
    if (title.length > MAX_BLOCK_TITLE) return `Keep the title under ${MAX_BLOCK_TITLE} characters.`;
    switch (type) {
      case "video":
        if (!draft.url.trim()) return "Paste a YouTube or Vimeo link.";
        return { title, url: draft.url.trim(), thumbnail: draft.thumbnail ?? null, duration: draft.duration, mode: draft.mode, layout: draft.layout };
      case "music": {
        if (draft.artist.length > MAX_ARTIST) return `Keep the artist under ${MAX_ARTIST} characters.`;
        const common = { title, artist: draft.artist.trim(), cover: draft.cover ?? null, layout: draft.layout };
        if (draft.source === "file") {
          if (!draft.src) return "Upload an audio file.";
          if (!title) return "Give the track a name.";
          return { ...common, source: "file", src: draft.src };
        }
        if (!draft.url.trim()) return "Paste a Spotify or SoundCloud link.";
        return { ...common, source: "link", url: draft.url.trim() };
      }
      case "gallery":
        if (draft.images.length === 0) return "Add at least one photo.";
        if (draft.caption.length > MAX_CAPTION) return `Keep the caption under ${MAX_CAPTION} characters.`;
        return {
          title,
          images: draft.images.map((image) => (image.alt?.trim() ? { url: image.url, alt: image.alt.trim() } : { url: image.url })),
          ratio: draft.ratio,
          fit: draft.fit,
          layout: draft.layout,
          caption: draft.caption.trim(),
          link: draft.link.trim(),
        };
      case "text":
        if (!draft.body.trim()) return "Write something for this block.";
        if (draft.body.length > MAX_TEXT_BODY) return `Keep it under ${MAX_TEXT_BODY} characters.`;
        if (draft.heading.length > MAX_TEXT_HEADING) return `Keep the heading under ${MAX_TEXT_HEADING} characters.`;
        return { heading: draft.heading.trim(), body: draft.body };
      case "header":
        if (!draft.text.trim()) return "Give this section a name.";
        if (draft.text.length > MAX_HEADER_TEXT) return `Keep it under ${MAX_HEADER_TEXT} characters.`;
        return { text: draft.text.trim(), arrange: draft.arrange };
    }
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    const value = input();
    if (typeof value === "string") {
      setFieldError(value);
      return;
    }
    // Sections then move their chosen items under them (one reorder, done by the page editor).
    const placeItems = (section: Block) => {
      if (type === "header" && sectionChoices) onSectionSaved?.(section, picked);
    };
    if (block)
      update.mutate(
        { id: block.id, input: value },
        {
          onSuccess: () => {
            placeItems(block);
            setClosing(true);
          },
        }
      );
    else
      add.mutate(
        { type, input: value },
        {
          onSuccess: (added) => {
            onAdded?.(added);
            placeItems(added);
            setClosing(true);
          },
        }
      );
  }

  const formId = `block-editor-${type}`;
  const busy = saving || uploading;
  const wrongKind = detected && detected.kind !== type && (type === "video" || type === "music");
  const showTitle = type === "video" || type === "music" || type === "gallery";
  const hasLayout = showTitle;

  return (
    <Modal
      title={isEdit ? `Edit ${info.label.toLowerCase()}` : `Add ${info.label.toLowerCase()}`}
      description={info.description}
      icon={info.icon}
      onClose={onClose}
      closing={closing}
      dismissible={!busy}
      size={type === "gallery" ? "lg" : "md"}
      footer={
        <>
          <button
            type="button"
            onClick={() => setClosing(true)}
            disabled={busy}
            className="inline-flex h-9 items-center rounded-lg border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form={formId}
            disabled={busy}
            className="inline-flex h-9 min-w-[104px] items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving && <Loader2 size={14} className="animate-spin" aria-hidden />}
            {saving ? "Saving" : uploading ? "Uploading…" : isEdit ? "Save changes" : type === "header" ? "Add section" : "Add block"}
          </button>
        </>
      }
    >
      <form id={formId} onSubmit={save} noValidate className="space-y-4">
        {type === "music" && (
          <Choice
            label="Source"
            value={draft.source}
            options={[
              { value: "link", label: "Spotify or SoundCloud" },
              { value: "file", label: "Upload a file" },
            ]}
            onChange={(source) => patch({ source })}
          />
        )}

        {(type === "video" || (type === "music" && draft.source === "link")) && (
          <TextField
            label="Link"
            type="url"
            value={draft.url}
            onChange={changeUrl}
            placeholder={URL_HINTS[type].placeholder}
            invalid={Boolean(fieldError || mutationError || wrongKind)}
            hint={
              detecting ? (
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 size={12} className="animate-spin" aria-hidden /> Looking up the link…
                </span>
              ) : wrongKind ? (
                <span className="text-red-600">
                  That looks like {detected.kind === "video" ? "a video" : detected.kind === "music" ? "music" : "a web page"}. Paste{" "}
                  {type === "video" ? "a YouTube or Vimeo link" : "a Spotify or SoundCloud link"} here.
                </span>
              ) : detected?.kind === type ? (
                <span className="inline-flex items-center gap-1.5 text-green-700">
                  <Sparkles size={12} aria-hidden /> Found it{detected.duration ? ` · ${formatDuration(detected.duration)}` : ""}. You can change anything below.
                </span>
              ) : (
                URL_HINTS[type].hint
              )
            }
          />
        )}

        {type === "music" && draft.source === "file" && (
          <AudioFileField value={draft.src} onChange={(src) => patch({ src })} onUploadingChange={setUploading} invalid={Boolean(fieldError) && !draft.src} />
        )}

        {showTitle && (
          <TextField
            label={type === "music" ? "Track name" : "Title"}
            optional={!(type === "music" && draft.source === "file")}
            value={draft.title}
            max={MAX_BLOCK_TITLE}
            onChange={(title) => {
              titleIsAuto.current = false;
              patch({ title });
            }}
            placeholder={type === "video" ? "Latest video" : type === "music" ? "Now playing" : "Recent work"}
          />
        )}

        {type === "music" && (
          <>
            <TextField
              label="Artist"
              optional
              value={draft.artist}
              max={MAX_ARTIST}
              onChange={(artist) => {
                artistIsAuto.current = false;
                patch({ artist });
              }}
            />
            <PictureField
              label="Cover"
              value={draft.cover}
              onChange={(cover) => patch({ cover })}
              onUploadingChange={setUploading}
              ratio="square"
              emptyHint={draft.source === "file" ? "Optional. A music note shows without one." : "Optional. Players show their own artwork."}
            />
          </>
        )}

        {type === "video" && (
          <>
            <PictureField
              label="Thumbnail"
              value={draft.thumbnail}
              onChange={(thumbnail) => patch({ thumbnail })}
              onUploadingChange={setUploading}
              original={detected?.kind === "video" ? detected.thumbnail : undefined}
              emptyHint="YouTube's own still is used. Vimeo videos show a plain card."
            />
            <Choice
              label="When someone clicks"
              value={draft.mode}
              options={[
                { value: "embed", label: "Play on my page" },
                { value: "linkOut", label: "Open on its site" },
              ]}
              onChange={(mode) => patch({ mode })}
            />
          </>
        )}

        {type === "gallery" && (
          <>
            <GalleryField images={draft.images} onChange={(images) => patch({ images })} onUploadingChange={setUploading} error={fieldError || undefined} />
            <Choice
              label="Photo shape"
              value={draft.ratio}
              options={[
                { value: "1:1", label: "Square", hint: "1:1" },
                { value: "4:5", label: "Portrait", hint: "4:5" },
                { value: "4:3", label: "Classic", hint: "4:3" },
                { value: "16:9", label: "Wide", hint: "16:9" },
              ]}
              onChange={(ratio) => patch({ ratio })}
            />
            <Choice
              label="Fit"
              value={draft.fit}
              options={[
                { value: "fill", label: "Fill the shape", hint: "Crops the edges" },
                { value: "fit", label: "Show whole image", hint: "Best for screenshots" },
              ]}
              onChange={(fit) => patch({ fit })}
            />
            <TextField
              label="Caption"
              optional
              value={draft.caption}
              max={MAX_CAPTION}
              onChange={(caption) => patch({ caption })}
              hint="Also used as the photo description for screen readers when a photo has none."
            />
            <TextField
              label="Link"
              optional
              type="url"
              value={draft.link}
              onChange={(link) => patch({ link })}
              placeholder="https://"
              hint="Clicking the photos opens this page instead of the full-screen viewer."
            />
          </>
        )}

        {type === "text" && (
          <>
            <TextField label="Heading" optional value={draft.heading} max={MAX_TEXT_HEADING} onChange={(heading) => patch({ heading })} placeholder="About me" />
            <TextField
              label="Text"
              multiline
              rows={5}
              value={draft.body}
              max={MAX_TEXT_BODY}
              onChange={(body) => patch({ body })}
              invalid={Boolean(fieldError) && !draft.body.trim()}
              placeholder="Share an update, opening hours, or a line about what you do. Line breaks are kept."
              hint="Text works best near the top of your page. Visitors see the first 3 lines, with Read more for the rest."
            />
          </>
        )}

        {type === "header" && (
          <>
            <TextField
              label="Section name"
              value={draft.text}
              max={MAX_HEADER_TEXT}
              onChange={(text) => patch({ text })}
              invalid={Boolean(fieldError) && !draft.text.trim()}
              placeholder="My work"
              hint="Shown as a small title above the section's items."
            />
            <Choice
              label="Show items as"
              value={draft.arrange}
              options={[
                { value: "stack", label: "Stacked", hint: "One under another" },
                { value: "carousel", label: "Side by side", hint: "Cards that scroll sideways" },
              ]}
              onChange={(arrange) => patch({ arrange })}
            />
            {sectionChoices && <SectionItemsField choices={sectionChoices} value={picked} onChange={setPicked} />}
          </>
        )}

        {hasLayout && (
          <div>
            <Choice
              label="Show as"
              value={draft.layout}
              options={[
                { value: "compact", label: "Compact", hint: "A row, like a link" },
                { value: "featured", label: "Featured", hint: "A large card" },
              ]}
              onChange={(layout) => patch({ layout })}
            />
            {draft.layout === "featured" && otherFeatured >= FEATURED_TIP_AT && (
              <p className="mt-2 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
                <span>
                  You already have {otherFeatured} featured items. Pages look best with 1–2 featured items.
                </span>
              </p>
            )}
          </div>
        )}

        {(fieldError && type !== "gallery") || mutationError ? (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {mutationError ? errorMessage(mutationError, "Couldn't save this block. Please try again.") : fieldError}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}
