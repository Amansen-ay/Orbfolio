import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { publicProfileUrl } from "@/shared/config/site";
import type { PublicProfile } from "@/shared/api/publicProfile";
import { ShareButton } from "./ShareButton";

/** "light" for light page backgrounds, "dark" for dark or strongly colored ones. */
type Tone = "light" | "dark";

/** Orbfolio logo and Share button. */
export function ProfileTopBar({ profile, name, tone = "light" }: { profile: PublicProfile; name: string; tone?: Tone }) {
  return (
    <header className="flex items-center justify-between py-5">
      <Link to="/" className={`text-xl font-black tracking-tight ${tone === "dark" ? "text-white" : "text-(--pp-heading)"}`}>
        Orbfolio
      </Link>
      <ShareButton url={publicProfileUrl(profile.username ?? "")} title={name} tone={tone === "dark" ? "dark" : "light"} />
    </header>
  );
}

/**
 * "Create your own Orbfolio", floating at the bottom of the screen while visitors scroll, then "Made with Orbfolio".
 * Sticky (not fixed) so it stays inside its own page, also in the editor's phone preview. At the end of the page it
 * rests in a space of its own: its height (44px) plus 24px above it, so it never covers the last block.
 * Place it straight in the page's full-height column so it has room to float.
 */
export function ProfileFooter({ align = "center", tone = "light" }: { align?: "center" | "start"; tone?: Tone }) {
  const isDark = tone === "dark";
  const alignClass = align === "center" ? "justify-center" : "justify-start";
  return (
    <>
      <div className={`pointer-events-none sticky bottom-4 z-30 mt-6 flex ${alignClass}`}>
        <Link
          to="/register"
          className={`pp-press pointer-events-auto inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold shadow-[0_8px_24px_-6px_rgba(15,23,42,0.35)] ${
            isDark ? "bg-white text-zinc-900 hover:bg-zinc-100" : "bg-zinc-900 text-white hover:bg-zinc-800"
          }`}
        >
          Create your own Orbfolio
          <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      <footer className={`flex pb-8 pt-3 ${alignClass}`}>
        <p className={`text-xs ${isDark ? "text-white/80" : "text-[color-mix(in_srgb,var(--pp-heading)_72%,transparent)]"}`}>
          Made with <span className={`font-semibold ${isDark ? "text-white" : "text-(--pp-heading)"}`}>Orbfolio</span>
        </p>
      </footer>
    </>
  );
}
