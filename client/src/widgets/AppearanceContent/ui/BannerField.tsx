import { useId, useState, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { ImageIcon, Loader2, RotateCcw, Upload } from "lucide-react";
import { OrbitBanner } from "@/shared/ui/OrbitBanner";
import { uploadBanner } from "@/shared/api/user";
import { errorMessage } from "@/shared/api/errorMessage";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

type BannerFieldProps = {
  /** The uploaded banner's URL, or undefined for the default Orbfolio banner. */
  value?: string;
  accent: string;
  onChange: (url: string | undefined) => void;
  title?: string;
  hint?: string;
  /** Preview box shape, e.g. "aspect-[3/1]". */
  aspectClass?: string;
  /** What shows when nothing is uploaded. Defaults to the Orbfolio banner. */
  fallback?: ReactNode;
};

/** Pick a banner image (uploaded right away, saved with the appearance) or go back to the default. */
export function BannerField({
  value,
  accent,
  onChange,
  title = "Banner",
  hint = "Shown above your links.",
  aspectClass = "aspect-[3/1]",
  fallback,
}: BannerFieldProps) {
  const inputId = useId();
  const [problem, setProblem] = useState<string | null>(null);
  const { mutate, isPending } = useMutation({ mutationFn: uploadBanner });

  function handleFile(file: File | undefined) {
    if (!file) return;
    setProblem(null);
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setProblem("Choose a JPG, PNG, WebP or GIF image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setProblem("That image is over 5 MB. Choose a smaller one.");
      return;
    }
    mutate(file, {
      onSuccess: (url) => onChange(url),
      onError: (error) => setProblem(errorMessage(error, "Couldn't upload the image. Please try again.")),
    });
  }

  return (
    <section className="border-b border-zinc-100 py-4">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-500">
          <ImageIcon size={16} />
        </span>
        <div>
          <h2 className="text-base font-bold text-zinc-900">{title}</h2>
          <p className="text-xs text-zinc-500">{hint}</p>
        </div>
      </div>

      <div className={`relative mt-3 overflow-hidden rounded-xl border border-zinc-200 ${aspectClass}`}>
        {value ? (
          <img src={value} alt={title} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          (fallback ?? <OrbitBanner accent={accent} />)
        )}
        {!value && (
          <span className="absolute left-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
            Default
          </span>
        )}
        {isPending && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 text-sm font-semibold text-white">
            <Loader2 size={16} className="animate-spin" />
            Uploading...
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label
          htmlFor={inputId}
          aria-disabled={isPending}
          className={`inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-sm font-semibold text-white transition hover:bg-zinc-800 ${
            isPending ? "pointer-events-none opacity-60" : ""
          }`}
        >
          <Upload size={15} />
          {value ? "Change image" : "Upload image"}
        </label>
        <input
          id={inputId}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="sr-only"
          disabled={isPending}
          onChange={(event) => {
            handleFile(event.target.files?.[0]);
            event.target.value = ""; // allow picking the same file again
          }}
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            disabled={isPending}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 px-3 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60"
          >
            <RotateCcw size={14} />
            Use default
          </button>
        )}
      </div>

      <p className="mt-2 text-xs text-zinc-400">JPG, PNG, WebP or GIF, up to 5 MB. Wide images look best.</p>
      {problem && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {problem}
        </p>
      )}
    </section>
  );
}
