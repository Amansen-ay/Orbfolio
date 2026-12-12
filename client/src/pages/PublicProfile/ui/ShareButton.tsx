import { useState } from "react";
import { Check, Share2 } from "lucide-react";

type ShareButtonProps = {
  url: string;
  title: string;
};

/** Uses the phone's native share sheet when available, otherwise copies the link. */
export function ShareButton({ url, title }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // The user closing the share sheet isn't an error worth falling back from.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: nothing else we can do silently.
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur-md transition hover:border-orange-400/60 hover:bg-orange-500/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/40"
    >
      {copied ? <Check size={16} strokeWidth={3} /> : <Share2 size={16} />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
