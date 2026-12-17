import { useRef } from "react";
import { Camera, RotateCcw } from "lucide-react";
import { AVATAR_TYPES, MAX_AVATAR_BYTES } from "../model/profileForm";

type AvatarFieldProps = {
  /** The photo to show: the new pick, else the saved one. */
  src?: string;
  name: string;
  isChanged: boolean;
  error?: string;
  onPick: (file: File) => void;
  onError: (message: string) => void;
  onUndo: () => void;
};

export function AvatarField({ src, name, isChanged, error, onPick, onError, onUndo }: AvatarFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Let the same file be picked again after an undo.
    event.target.value = "";
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type)) {
      onError("Use a JPG, PNG, WebP or GIF image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      onError("That image is over 5 MB. Pick a smaller one.");
      return;
    }
    onPick(file);
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="group relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-orange-100 ring-4 ring-white shadow-md outline-none focus-visible:ring-orange-200"
        aria-label="Change profile photo"
      >
        {src ? (
          <img src={src} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-2xl font-bold text-orange-600">{initials || "?"}</span>
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          <Camera size={20} aria-hidden />
        </span>
      </button>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 px-3 text-sm font-semibold text-zinc-700 transition hover:border-orange-200 hover:bg-orange-50"
          >
            <Camera size={15} aria-hidden />
            {src ? "Change photo" : "Upload photo"}
          </button>
          {isChanged && (
            <button
              type="button"
              onClick={onUndo}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800"
            >
              <RotateCcw size={14} aria-hidden />
              Undo
            </button>
          )}
        </div>
        <p className={`mt-2 text-xs ${error ? "text-red-600" : "text-zinc-500"}`} role={error ? "alert" : undefined}>
          {error ?? (isChanged ? "New photo, save to apply." : "JPG, PNG, WebP or GIF, up to 5 MB.")}
        </p>
      </div>

      <input ref={inputRef} type="file" accept={AVATAR_TYPES.join(",")} className="hidden" onChange={handleChange} />
    </div>
  );
}
