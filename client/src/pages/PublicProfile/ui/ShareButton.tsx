import { useState } from "react";
import { Check, Share2 } from "lucide-react";

type ShareButtonProps = {
  url: string;
  title: string;
  /** "dark" for the dark cover (default), "light" for light backgrounds. */
  tone?: "dark" | "light";
};

/** Uses the phone's native share sheet when available, otherwise copies the link. */
const TONE_CLASSES = {
  // Dark enough behind white text to read at 4.5:1 over any photo or glow.
  dark: "border-white/15 bg-black/35 text-white backdrop-blur-md",
  light: "border-(--pp-border) bg-(--pp-surface) text-(--pp-heading) shadow-sm",
};

export function ShareButton({ url, title, tone = "dark" }: ShareButtonProps) {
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
      className={`flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${TONE_CLASSES[tone]} hover:border-(--pp-accent)/60 hover:bg-(--pp-accent)/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/40`}
    >
      {copied ? <Check size={16} strokeWidth={3} /> : <Share2 size={16} />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
