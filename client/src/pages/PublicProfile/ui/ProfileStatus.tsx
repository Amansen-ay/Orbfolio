import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CloudOff, Lock, RotateCw, ServerCrash, UserRoundX, WifiOff, type LucideIcon } from "lucide-react";

type StatusLayoutProps = {
  icon: LucideIcon;
  code?: string;
  title: string;
  description: ReactNode;
  actions: ReactNode;
};

const primaryButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButton =
  "inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50";

/**
 * Plain full-page status screen for a profile that can't be shown: neutral background,
 * a small header, and a short message with clear next steps. No decoration or motion.
 */
function StatusLayout({ icon: Icon, code, title, description, actions }: StatusLayoutProps) {
  return (
    <div className="flex min-h-[var(--pp-vh,100dvh)] flex-col bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
          <Link to="/" className="text-lg font-black tracking-tight text-zinc-900">
            Orb<span className="text-orange-500">folio</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link
              to="/login"
              className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-orange-600"
            >
              Create your page
              <ArrowRight size={14} aria-hidden />
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="w-full max-w-md">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 shadow-sm">
            <Icon size={18} aria-hidden />
          </span>
          {code && <p className="mt-6 text-xs font-medium uppercase tracking-wider text-zinc-400">{code}</p>}
          <h1 className={`${code ? "mt-1.5" : "mt-6"} text-xl font-semibold tracking-tight text-zinc-900`}>{title}</h1>
          <p className="mt-2 text-sm leading-6 text-zinc-500">{description}</p>
          <div className="mt-6 flex flex-wrap gap-2">{actions}</div>
        </div>
      </main>

      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <span className="text-xs text-zinc-500">© {new Date().getFullYear()} Orbfolio</span>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-zinc-500 sm:inline">Want a page like this?</span>
            <Link
              to="/register"
              className="group inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-800 shadow-sm transition-colors hover:border-zinc-300 hover:bg-zinc-50"
            >
              Create your own page
              <ArrowRight size={13} className="text-zinc-400 transition-colors group-hover:text-zinc-700" aria-hidden />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function ProfileOffline() {
  return (
    <StatusLayout
      icon={WifiOff}
      title="You're offline"
      description="This page needs an internet connection. Check your Wi‑Fi or network; it will load on its own as soon as you're back online."
      actions={
        <Link to="/" className={secondaryButton}>
          Go to homepage
        </Link>
      }
    />
  );
}

export function ProfileLoadFailed({ onRetry, retrying, unreachable }: { onRetry: () => void; retrying: boolean; unreachable: boolean }) {
  return (
    <StatusLayout
      icon={unreachable ? CloudOff : ServerCrash}
      title={unreachable ? "We can't reach Orbfolio" : "We couldn't load this page"}
      description={
        unreachable
          ? "Your connection is fine, but our servers didn't respond. This is usually brief. Please try again in a moment."
          : "Something went wrong on our side. Please try again in a moment."
      }
      actions={
        <>
          <button type="button" onClick={onRetry} disabled={retrying} className={primaryButton}>
            <RotateCw size={15} className={retrying ? "animate-spin" : ""} aria-hidden />
            {retrying ? "Retrying" : "Try again"}
          </button>
          <Link to="/" className={secondaryButton}>
            Go to homepage
          </Link>
        </>
      }
    />
  );
}

export function ProfileNotFound({ username }: { username: string }) {
  return (
    <StatusLayout
      icon={UserRoundX}
      code="404"
      title="Page not found"
      description={
        <>
          There's no Orbfolio page at <span className="font-medium text-zinc-900">/{username}</span>. Check the link, or claim this
          username for yourself.
        </>
      }
      actions={
        <>
          <Link to={`/register?username=${encodeURIComponent(username)}`} className={primaryButton}>
            Claim @{username}
          </Link>
          <Link to="/" className={secondaryButton}>
            Go to homepage
          </Link>
        </>
      }
    />
  );
}

export function ProfilePrivate({ username }: { username: string }) {
  return (
    <StatusLayout
      icon={Lock}
      title="This page is private"
      description={
        <>
          The owner of <span className="font-medium text-zinc-900">@{username}</span> has made their page private. Check back later.
        </>
      }
      actions={
        <Link to="/" className={secondaryButton}>
          Go to homepage
        </Link>
      }
    />
  );
}
