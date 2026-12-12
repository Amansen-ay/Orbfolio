import { useState } from "react";
import axios from "axios";
import { X } from "lucide-react";
import { useAddLink } from "@/shared/hooks/useAddLink";
import { useUpdateLink } from "@/shared/hooks/useUpdateLink";

type LinkFormModalProps = {
  onClose: () => void;
  link?: {
    id: string;
    title: string;
    url: string;
  };
};

export function LinkFormModal({ onClose, link }: LinkFormModalProps) {
  const isEditMode = Boolean(link);
  const [title, setTitle] = useState(link?.title ?? "");
  const [url, setUrl] = useState(link?.url ?? "");
  const [error, setError] = useState("");
  const { mutateAsync: addLink, isPending: isAdding } = useAddLink();
  const { mutateAsync: updateLink, isPending: isUpdating } = useUpdateLink();
  const isPending = isAdding || isUpdating;

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim()) {
      setError("Link name is required.");
      return;
    }

    if (!url.trim()) {
      setError("URL is required.");
      return;
    }

    try {
      if (isEditMode && link) {
        await updateLink({ id: link.id, title: title.trim(), url: url.trim() });
      } else {
        await addLink({ title: title.trim(), url: url.trim() });
      }
      onClose();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(error.response?.data?.message ?? "Failed to save link.");
      } else {
        setError("Something went wrong.");
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-zinc-900">
            {isEditMode ? "Edit Link" : "Add New Link"}
          </h3>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-zinc-700">
              Link Name
            </label>

            <input
              type="text"
              placeholder="e.g. GitHub, YouTube"
              className="
                h-12
                w-full
                rounded-xl
                border
                border-zinc-200
                px-4
                outline-none
                transition-all
                duration-200
                focus:border-orange-500
                focus:ring-4
                focus:ring-orange-100
              "
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError("");
              }}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-zinc-700">
              URL
            </label>

            <input
              type="text"
              placeholder="https://github.com/username"
              className="
                h-12
                w-full
                rounded-xl
                border
                border-zinc-200
                px-4
                outline-none
                transition-all
                duration-200
                focus:border-orange-500
                focus:ring-4
                focus:ring-orange-100
              "
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError("");
              }}
            />
          </div>

          {error && (
            <div className="text-sm font-medium text-red-600">{error}</div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="
                rounded-xl
                px-5
                py-3
                font-medium
                text-zinc-600
                transition
                hover:bg-zinc-100
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="
                rounded-xl
                bg-orange-500
                px-5
                py-3
                font-medium
                text-white
                transition
                hover:bg-orange-600
                disabled:opacity-60
              "
            >
              {isPending
                ? (isEditMode ? "Saving..." : "Adding...")
                : (isEditMode ? "Save Changes" : "Add Link")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
