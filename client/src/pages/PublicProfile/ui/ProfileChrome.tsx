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
        Orb<span className={tone === "dark" ? "text-white/70" : "text-(--pp-accent)"}>folio</span>
      </Link>
      <ShareButton url={publicProfileUrl(profile.username ?? "")} title={name} tone={tone === "dark" ? "dark" : "light"} />
    </header>
  );
}

/** "Create your own Orbfolio" and "Made with Orbfolio". */
export function ProfileFooter({ align = "center", tone = "light" }: { align?: "center" | "start"; tone?: Tone }) {
  const isDark = tone === "dark";
  return (
    <footer className={`flex flex-col gap-3 pb-8 ${align === "center" ? "items-center text-center" : "items-start"}`}>
      <Link
        to="/register"
        className={`group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-lg transition hover:-translate-y-0.5 ${
          isDark
            ? "bg-white text-zinc-900 shadow-black/20 hover:bg-zinc-100"
            : "bg-zinc-900 text-white shadow-zinc-900/10 hover:bg-zinc-800"
        }`}
      >
        Create your own Orbfolio
        <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
      </Link>
      <p className={`text-xs ${isDark ? "text-white/65" : "text-(--pp-text)"}`}>
        Made with <span className={`font-semibold ${isDark ? "text-white" : "text-(--pp-accent)"}`}>Orbfolio</span>
      </p>
    </footer>
  );
}
