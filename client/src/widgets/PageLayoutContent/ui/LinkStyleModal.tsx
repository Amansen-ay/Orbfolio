import { useRef, useState } from "react";
import { Loader2, RefreshCw, Sparkles } from "lucide-react";
import { Modal } from "@/shared/ui/Modal";
import { previewUrl } from "@/shared/api/blocks";
import { errorMessage } from "@/shared/api/errorMessage";
import { useUpdateLink } from "@/shared/hooks/useUpdateLink";
import type { ServerLink } from "@/widgets/MyLinksContent/model/linkList";
import { Choice, PictureField } from "@/widgets/ContentBlocksContent/ui/EditorFields";

type LinkStyleModalProps = {
  link: ServerLink;
  /** The title of another link that is highlighted now: highlighting this one turns that off. */
  highlightedElsewhere?: string;
  onClose: () => void;
};

/**
 * Classic (the template's button) or featured (a big card with a picture). Choosing featured fetches the
 * page's own preview picture when the link has none; the owner can replace or remove it.
 */
export function LinkStyleModal({ link, highlightedElsewhere, onClose }: LinkStyleModalProps) {
  const [layout, setLayout] = useState<"classic" | "featured">(link.layout ?? "classic");
  const [highlight, setHighlight] = useState(Boolean(link.highlight));
  const [thumbnail, setThumbnail] = useState<string | undefined>(link.thumbnail);
  const [fetching, setFetching] = useState(false);
  const [fetchNote, setFetchNote] = useState("");
  const [uploading, setUploading] = useState(false);
  const [closing, setClosing] = useState(false);
  const update = useUpdateLink();
  const asked = useRef(false);

  async function fetchPicture() {
    setFetching(true);
    setFetchNote("");
    try {
      const found = await previewUrl(link.url);
      if (found.thumbnail) setThumbnail(found.thumbnail);
      else setFetchNote("That page doesn't offer a preview picture. Upload one instead.");
    } catch (error) {
      setFetchNote(errorMessage(error, "Couldn't read that page. Upload a picture instead."));
    } finally {
      setFetching(false);
    }
  }

  function chooseLayout(next: "classic" | "featured") {
    setLayout(next);
    // Featured with no picture yet: look one up once, as soon as the owner picks it.
    if (next === "featured" && !thumbnail && !asked.current) {
      asked.current = true;
      void fetchPicture();
    }
  }

  const busy = update.isPending || uploading || fetching;

  return (
    <Modal
      title="Link style"
      description={link.title}
      icon={Sparkles}
      onClose={onClose}
      closing={closing}
      dismissible={!busy}
      footer={
        <>
          <button
            type="button"
            onClick={() => setClosing(true)}
            disabled={update.isPending}
            className="inline-flex h-9 items-center rounded-lg border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              update.mutate({ id: link.id, layout, thumbnail: thumbnail ?? null, highlight }, { onSuccess: () => setClosing(true) })
            }
            className="inline-flex h-9 min-w-[104px] items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-orange-600 disabled:opacity-70"
          >
            {update.isPending && <Loader2 size={14} className="animate-spin" aria-hidden />}
            {update.isPending ? "Saving" : "Save"}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <Choice
          label="Show this link as"
          value={layout}
          options={[
            { value: "classic", label: "Classic", hint: "Your template's button" },
            { value: "featured", label: "Featured", hint: "Big card with a picture" },
          ]}
          onChange={chooseLayout}
        />

        {layout === "featured" && (
          <div className="space-y-2">
            <PictureField
              label="Picture"
              value={thumbnail}
              onChange={setThumbnail}
              onUploadingChange={setUploading}
              emptyHint="Without a picture, the card uses your accent color."
            />
            <button
              type="button"
              onClick={() => void fetchPicture()}
              disabled={fetching}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 disabled:opacity-60"
            >
              {fetching ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <RefreshCw size={13} aria-hidden />}
              {fetching ? "Looking at the page…" : "Use the page's own picture"}
            </button>
            {fetchNote && <p className="text-xs text-zinc-500">{fetchNote}</p>}
          </div>
        )}

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-200 px-3.5 py-3 transition-colors hover:bg-zinc-50">
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-zinc-900">Highlight</span>
            <span className="mt-0.5 block text-xs leading-5 text-zinc-500">
              A gentle pulse every few seconds draws the eye. One link per page; it stays still for visitors who turn off motion.
              {highlight && highlightedElsewhere && (
                <span className="mt-1 block text-amber-700">This turns off the highlight on “{highlightedElsewhere}”.</span>
              )}
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={highlight}
            onChange={(event) => setHighlight(event.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden
            className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-zinc-200 transition-colors peer-checked:bg-orange-500 peer-focus-visible:ring-4 peer-focus-visible:ring-orange-500/20 after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-4"
          />
        </label>

        {update.error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {errorMessage(update.error, "Couldn't save the style. Please try again.")}
          </p>
        )}
      </div>
    </Modal>
  );
}
