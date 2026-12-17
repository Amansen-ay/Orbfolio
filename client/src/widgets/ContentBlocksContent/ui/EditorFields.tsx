import { useId, useRef, useState, type ReactNode } from "react";
import { Check, ImagePlus, Loader2, Music2, RotateCcw, Trash2, Upload } from "lucide-react";
import { uploadBlockAudio, uploadBlockImage } from "@/shared/api/blocks";
import { errorMessage } from "@/shared/api/errorMessage";
import { resizedImage } from "@/shared/config/blockEmbeds";

const fieldClass = (invalid: boolean) =>
  `w-full rounded-lg border bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:ring-4 ${
    invalid ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-zinc-200 focus:border-orange-400 focus:ring-orange-100"
  }`;

function Label({ htmlFor, children, count, max, optional }: { htmlFor?: string; children: ReactNode; count?: number; max?: number; optional?: boolean }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between">
      <label htmlFor={htmlFor} className="text-sm font-medium text-zinc-800">
        {children} {optional && <span className="font-normal text-zinc-400">(optional)</span>}
      </label>
      {max !== undefined && count !== undefined && (
        <span className={`text-xs tabular-nums ${count > max ? "text-red-600" : "text-zinc-400"}`}>
          {count}/{max}
        </span>
      )}
    </div>
  );
}

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  optional?: boolean;
  placeholder?: string;
  hint?: ReactNode;
  invalid?: boolean;
  type?: "text" | "url";
  multiline?: boolean;
  rows?: number;
};

/** A labelled input or textarea with a live character count when it has a limit. */
export function TextField({ label, value, onChange, max, optional, placeholder, hint, invalid = false, type = "text", multiline, rows = 4 }: TextFieldProps) {
  const id = useId();
  const over = max !== undefined && value.length > max;
  return (
    <div>
      <Label htmlFor={id} count={value.length} max={max} optional={optional}>
        {label}
      </Label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          rows={rows}
          maxLength={max}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={invalid || over}
          className={`${fieldClass(invalid || over)} resize-y py-2.5 leading-6`}
        />
      ) : (
        <input
          id={id}
          type={type}
          inputMode={type === "url" ? "url" : undefined}
          spellCheck={type === "url" ? false : undefined}
          value={value}
          maxLength={max}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={invalid || over}
          className={`${fieldClass(invalid || over)} h-10`}
        />
      )}
      {hint && <div className="mt-1.5 text-xs text-zinc-500">{hint}</div>}
    </div>
  );
}

type ChoiceProps<T extends string> = {
  label: string;
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (value: T) => void;
};

/** A row of mutually exclusive options (radio group styled as segments). */
export function Choice<T extends string>({ label, value, options, onChange }: ChoiceProps<T>) {
  const id = useId();
  return (
    <div>
      <p id={id} className="mb-1.5 text-sm font-medium text-zinc-800">
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={id} className={`grid gap-1 rounded-lg bg-zinc-100 p-1`} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className={`rounded-md px-2 py-1.5 text-center text-sm font-medium transition ${active ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-800"}`}
            >
              <span className="block">{option.label}</span>
              {option.hint && <span className="block text-[11px] font-normal text-zinc-400">{option.hint}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

type PictureFieldProps = {
  label: string;
  value?: string;
  onChange: (url: string | undefined) => void;
  onUploadingChange?: (uploading: boolean) => void;
  /** Shown when there is no picture, e.g. "YouTube's own still is used". */
  emptyHint?: string;
  /** Offer "Use original" when the picture was changed from an auto-detected one. */
  original?: string;
  ratio?: "video" | "square";
};

/** A thumbnail or cover: preview, upload a replacement, or remove it. */
export function PictureField({ label, value, onChange, onUploadingChange, emptyHint, original, ratio = "video" }: PictureFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File) {
    setError("");
    setUploading(true);
    onUploadingChange?.(true);
    try {
      onChange(await uploadBlockImage(file));
    } catch (err) {
      setError(errorMessage(err, "That picture couldn't be uploaded. Try another one."));
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  return (
    <div>
      <Label>{label}</Label>
      <div className="flex items-center gap-3">
        <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-400 ${ratio === "video" ? "h-16 w-28" : "h-16 w-16"}`}>
          {value ? <img src={resizedImage(value, 240)} alt="" className="h-full w-full object-cover" /> : <ImagePlus size={18} aria-hidden />}
          {uploading && (
            <span className="absolute inset-0 flex items-center justify-center bg-white/70">
              <Loader2 size={16} className="animate-spin text-zinc-600" aria-hidden />
            </span>
          )}
        </span>
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 shadow-sm transition hover:bg-zinc-50 disabled:opacity-50"
          >
            <Upload size={13} aria-hidden />
            {value ? "Replace" : "Upload"}
          </button>
          {original && value !== original && (
            <button type="button" onClick={() => onChange(original)} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100">
              <RotateCcw size={13} aria-hidden />
              Use original
            </button>
          )}
          {value && (
            <button type="button" onClick={() => onChange(undefined)} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-zinc-500 hover:bg-red-50 hover:text-red-600">
              <Trash2 size={13} aria-hidden />
              Remove
            </button>
          )}
          {!value && emptyHint && <p className="w-full text-xs text-zinc-500">{emptyHint}</p>}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void upload(file);
          }}
        />
      </div>
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

type AudioFileFieldProps = {
  value?: string;
  onChange: (url: string | undefined) => void;
  onUploadingChange?: (uploading: boolean) => void;
  invalid?: boolean;
};

/** Upload one audio file (MP3, M4A, AAC, OGG, WAV, WebM or FLAC, up to 15 MB). */
export function AudioFileField({ value, onChange, onUploadingChange, invalid }: AudioFileFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");

  async function upload(file: File) {
    setError("");
    setUploading(true);
    onUploadingChange?.(true);
    try {
      onChange(await uploadBlockAudio(file));
      setFileName(file.name);
    } catch (err) {
      setError(errorMessage(err, "That file couldn't be uploaded. Try another one."));
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  return (
    <div>
      <Label>Audio file</Label>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className={`flex w-full items-center gap-3 rounded-lg border border-dashed px-3 py-3 text-left transition hover:bg-zinc-50 disabled:opacity-70 ${
          invalid ? "border-red-300" : "border-zinc-300"
        }`}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500">
          {uploading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : value ? <Check size={16} className="text-green-600" aria-hidden /> : <Music2 size={16} aria-hidden />}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-zinc-800">
            {uploading ? "Uploading…" : value ? fileName || "Audio file uploaded" : "Choose an audio file"}
          </span>
          <span className="block text-xs text-zinc-500">{value ? "Click to replace" : "MP3, M4A, AAC, OGG, WAV or FLAC, up to 15 MB"}</span>
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void upload(file);
        }}
      />
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}
