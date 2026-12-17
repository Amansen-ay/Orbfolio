import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { MAX_GALLERY_IMAGES, MAX_IMAGE_ALT, uploadBlockImage, type GalleryImage } from "@/shared/api/blocks";
import { errorMessage } from "@/shared/api/errorMessage";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

type GalleryFieldProps = {
  images: GalleryImage[];
  onChange: (images: GalleryImage[]) => void;
  onUploadingChange: (uploading: boolean) => void;
  error?: string;
};

/** Upload several photos at once, then reorder, describe or remove each. */
export function GalleryField({ images, onChange, onUploadingChange, error }: GalleryFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const room = MAX_GALLERY_IMAGES - images.length;

  async function handleFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? []);
    if (files.length === 0) return;
    setUploadError("");
    const accepted = files.filter((file) => TYPES.includes(file.type) && file.size <= MAX_BYTES).slice(0, room);
    if (accepted.length < files.length) {
      setUploadError(
        files.length > room ? `Only ${room} more photo${room === 1 ? "" : "s"} fit in this gallery.` : "Some files were skipped: use JPG, PNG, WebP or GIF up to 5 MB."
      );
    }
    if (accepted.length === 0) return;

    setUploading(accepted.length);
    onUploadingChange(true);
    let current = images;
    // One at a time so a slow connection doesn't time out every upload together.
    for (const file of accepted) {
      try {
        const url = await uploadBlockImage(file);
        current = [...current, { url }];
        onChange(current);
      } catch (err) {
        setUploadError(errorMessage(err, "A photo couldn't be uploaded. Try again."));
      }
      setUploading((count) => count - 1);
    }
    onUploadingChange(false);
  }

  function move(index: number, step: number) {
    const next = [...images];
    const [item] = next.splice(index, 1);
    next.splice(index + step, 0, item);
    onChange(next);
  }

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-sm font-medium text-zinc-800">Photos</span>
        <span className="text-xs tabular-nums text-zinc-400">
          {images.length}/{MAX_GALLERY_IMAGES}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {images.map((image, index) => (
          <div key={image.url} className="group relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
            <img src={image.url} alt={image.alt ?? ""} className="aspect-square w-full object-cover" />
            <div className="absolute inset-x-0 top-0 flex justify-between p-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label="Move photo earlier"
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-zinc-700 shadow-sm hover:bg-white disabled:opacity-40"
                >
                  <ArrowLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === images.length - 1}
                  aria-label="Move photo later"
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-zinc-700 shadow-sm hover:bg-white disabled:opacity-40"
                >
                  <ArrowRight size={14} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onChange(images.filter((_, i) => i !== index))}
                aria-label="Remove photo"
                className="flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-red-600 shadow-sm hover:bg-white"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <input
              type="text"
              value={image.alt ?? ""}
              maxLength={MAX_IMAGE_ALT}
              onChange={(event) => onChange(images.map((item, i) => (i === index ? { ...item, alt: event.target.value } : item)))}
              placeholder="Describe photo"
              aria-label={`Description for photo ${index + 1}`}
              className="w-full border-t border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-800 outline-none placeholder:text-zinc-400 focus:bg-orange-50/40"
            />
          </div>
        ))}

        {Array.from({ length: uploading }, (_, index) => (
          <div key={`uploading-${index}`} className="flex aspect-square items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-400">
            <Loader2 size={18} className="animate-spin" aria-label="Uploading" />
          </div>
        ))}

        {room - uploading > 0 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-xs font-medium transition-colors hover:border-orange-300 hover:bg-orange-50/50 hover:text-orange-600 ${
              error ? "border-red-300 text-red-600" : "border-zinc-300 text-zinc-500"
            }`}
          >
            <ImagePlus size={18} aria-hidden />
            Add photos
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={TYPES.join(",")}
        multiple
        className="hidden"
        onChange={(event) => {
          void handleFiles(event.target.files);
          event.target.value = "";
        }}
      />

      {uploadError || error ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {uploadError || error}
        </p>
      ) : (
        <p className="mt-1.5 text-xs text-zinc-500">JPG, PNG, WebP or GIF, up to 5 MB each. Descriptions help screen reader users.</p>
      )}
    </div>
  );
}
