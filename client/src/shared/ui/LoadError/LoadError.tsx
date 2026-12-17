import { Link } from "react-router-dom";
import { CloudOff, RefreshCw, ServerCrash, WifiOff, type LucideIcon } from "lucide-react";
import { requestProblem, type RequestProblem } from "@/shared/api/requestProblem";

type LoadErrorProps = {
  /** What failed to load, e.g. "your profile". */
  subject: string;
  onRetry: () => void;
  retrying?: boolean;
  /** The failed request's error, to say why it failed (offline, server unreachable, server error). */
  error?: unknown;
  className?: string;
};

const COPY: Record<RequestProblem, { icon: LucideIcon; title: (subject: string) => string; text: string }> = {
  offline: {
    icon: WifiOff,
    title: () => "You're offline",
    text: "Check your Wi‑Fi or network connection, then try again. Your data is safe.",
  },
  unreachable: {
    icon: CloudOff,
    title: () => "We can't reach Orbfolio",
    text: "Your connection is fine, but our servers didn't respond. This is usually brief. Try again in a moment.",
  },
  server: {
    icon: ServerCrash,
    title: (subject) => `We couldn't load ${subject}`,
    text: "Something went wrong on our side. Your data is safe. Try again in a moment.",
  },
  expired: {
    icon: CloudOff,
    title: (subject) => `We couldn't load ${subject}`,
    text: "Your session has ended. Sign in again to continue.",
  },
  other: {
    icon: CloudOff,
    title: (subject) => `We couldn't load ${subject}`,
    text: "Something went wrong. Your data is safe. Try again in a moment.",
  },
};

/** Inline panel shown in place of page content when a request fails. */
export function LoadError({ subject, onRetry, retrying = false, error, className = "" }: LoadErrorProps) {
  const copy = COPY[requestProblem(error)];
  const Icon = copy.icon;
  return (
    <section
      role="alert"
      className={`fade-up-in rounded-xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`}
    >
      <div className="flex flex-col items-center px-6 py-14 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-500">
          <Icon size={20} strokeWidth={1.75} aria-hidden />
        </span>
        <h2 className="mt-4 text-[15px] font-semibold text-zinc-900">{copy.title(subject)}</h2>
        <p className="mt-1 max-w-sm text-sm leading-6 text-zinc-500">
          {copy.text}
        </p>
        <div className="mt-6 flex items-center gap-2">
          <Link
            to="/dashboard"
            className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
          >
            Back to dashboard
          </Link>
          <button
            type="button"
            onClick={onRetry}
            disabled={retrying}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
          >
            <RefreshCw size={14} className={retrying ? "animate-spin" : ""} aria-hidden />
            {retrying ? "Retrying…" : "Try again"}
          </button>
        </div>
      </div>
    </section>
  );
}
