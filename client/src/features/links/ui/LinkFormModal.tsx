import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import { Link2, Loader2, Pencil, X } from "lucide-react";
import { useAddLink } from "@/shared/hooks/useAddLink";
import { useUpdateLink } from "@/shared/hooks/useUpdateLink";
import { getPreviewIcon } from "@/widgets/DashboardContent/ui/previewIcon";

type LinkFormModalProps = {
  onClose: () => void;
  link?: {
    id: string;
    title: string;
    url: string;
  };
};

type FieldErrors = { title?: string; url?: string };

const MAX_TITLE = 60;

const inputClass = (invalid: boolean) =>
  `h-10 w-full rounded-lg border bg-white text-sm text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:ring-4 ${
    invalid ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-zinc-200 focus:border-orange-400 focus:ring-orange-100"
  }`;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Add or edit a link. Opens over the whole page with a short rise-in and closes with a fade-out. */
export function LinkFormModal({ onClose, link }: LinkFormModalProps) {
  const isEditMode = Boolean(link);
  const [title, setTitle] = useState(link?.title ?? "");
  const [url, setUrl] = useState(link?.url ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [closing, setClosing] = useState(false);
  const { mutateAsync: addLink, isPending: isAdding } = useAddLink();
  const { mutateAsync: updateLink, isPending: isUpdating } = useUpdateLink();
  const isPending = isAdding || isUpdating;

  const titleId = useId();
  const descriptionId = useId();
  const titleInputId = useId();
  const urlInputId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);

  // Play the close animation, then unmount. Without motion there's no animation to wait for.
  function close() {
    if (closing) return;
    if (prefersReducedMotion()) onClose();
    else setClosing(true);
  }

  // Latest onClose for the key handler, which is set up once.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Focus the first field, lock page scroll, and handle Esc / Tab while open.
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    firstInputRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setClosing(true);
        if (prefersReducedMotion()) onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled])");
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (!title.trim()) next.title = "Give your link a name.";
    else if (title.trim().length > MAX_TITLE) next.title = `Keep it under ${MAX_TITLE} characters.`;
    if (!url.trim()) next.url = "Add the address this link opens.";
    return next;
  }

  async function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (next.title || next.url) return;

    try {
      if (isEditMode && link) {
        await updateLink({ id: link.id, title: title.trim(), url: url.trim() });
      } else {
        await addLink({ title: title.trim(), url: url.trim() });
      }
      close();
    } catch (error) {
      setServerError(
        axios.isAxiosError(error) ? (error.response?.data?.message ?? "Couldn't save this link. Please try again.") : "Something went wrong. Please try again."
      );
    }
  }

  const HeaderIcon = isEditMode ? Pencil : Link2;

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div
        aria-hidden
        className={`${closing ? "modal-backdrop-out" : "modal-backdrop-in"} absolute inset-0 bg-zinc-950/40 backdrop-blur-[2px]`}
        onClick={close}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onAnimationEnd={(event) => {
          if (closing && event.target === event.currentTarget) onClose();
        }}
        className={`${closing ? "modal-panel-out" : "modal-panel-in"} relative w-full max-w-md overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_24px_64px_rgba(15,23,42,0.22)]`}
      >
        {/* Header */}
        <div className="flex items-start gap-3 px-5 pb-4 pt-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 shadow-sm">
            <HeaderIcon size={16} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-base font-semibold text-zinc-900">
              {isEditMode ? "Edit link" : "Add a link"}
            </h2>
            <p id={descriptionId} className="mt-0.5 text-sm text-zinc-500">
              {isEditMode ? "Update the name or address visitors see." : "It shows up as a button on your page."}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="-mr-1 -mt-1 flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Fields */}
          <div className="space-y-4 border-t border-zinc-100 px-5 py-5">
            <div>
              <div className="mb-1.5 flex items-baseline justify-between">
                <label htmlFor={titleInputId} className="text-sm font-medium text-zinc-800">
                  Name
                </label>
                <span className={`text-xs tabular-nums ${title.length > MAX_TITLE ? "text-red-600" : "text-zinc-400"}`}>
                  {title.length}/{MAX_TITLE}
                </span>
              </div>
              <input
                ref={firstInputRef}
                id={titleInputId}
                type="text"
                placeholder="e.g. Portfolio, GitHub, YouTube"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setErrors((current) => ({ ...current, title: undefined }));
                  setServerError("");
                }}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? `${titleInputId}-error` : undefined}
                className={`${inputClass(Boolean(errors.title))} px-3`}
              />
              {errors.title && (
                <p id={`${titleInputId}-error`} className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <label htmlFor={urlInputId} className="mb-1.5 block text-sm font-medium text-zinc-800">
                URL
              </label>
              <div className="relative">
                {/* The icon updates as you type, like the one shown on your page */}
                <span className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 text-zinc-400">
                  {url.trim() ? getPreviewIcon(url.trim()) : <Link2 size={15} />}
                </span>
                <input
                  id={urlInputId}
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  spellCheck={false}
                  placeholder="https://github.com/username"
                  value={url}
                  onChange={(event) => {
                    setUrl(event.target.value);
                    setErrors((current) => ({ ...current, url: undefined }));
                    setServerError("");
                  }}
                  aria-invalid={Boolean(errors.url)}
                  aria-describedby={errors.url ? `${urlInputId}-error` : `${urlInputId}-hint`}
                  className={`${inputClass(Boolean(errors.url))} pl-9 pr-3`}
                />
              </div>
              {errors.url ? (
                <p id={`${urlInputId}-error`} className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.url}
                </p>
              ) : (
                <p id={`${urlInputId}-hint`} className="mt-1.5 text-xs text-zinc-500">
                  A website, social profile or email (mailto:you@example.com).
                </p>
              )}
            </div>

            {serverError && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {serverError}
              </p>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t border-zinc-100 bg-zinc-50/70 px-5 py-3">
            <button
              type="button"
              onClick={close}
              className="inline-flex h-9 items-center rounded-lg border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex h-9 min-w-[104px] items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isPending && <Loader2 size={14} className="animate-spin" aria-hidden />}
              {isPending ? (isEditMode ? "Saving" : "Adding") : isEditMode ? "Save changes" : "Add link"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
