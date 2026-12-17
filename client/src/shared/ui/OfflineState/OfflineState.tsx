import { WifiOff } from "lucide-react";

/** In place of a page that needs the network to load anything. It loads by itself once the connection is back. */
export function OfflineState({ className = "" }: { className?: string }) {
  return (
    <section role="status" aria-live="polite" className={`fade-up-in rounded-xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`}>
      <div className="flex flex-col items-center px-6 py-16 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-500">
          <WifiOff size={20} strokeWidth={1.75} aria-hidden />
        </span>
        <h2 className="mt-4 text-[15px] font-semibold text-zinc-900">You're offline</h2>
        <p className="mt-1 max-w-sm text-sm leading-6 text-zinc-500">
          This page needs an internet connection to load. Check your Wi‑Fi or network, and it will load on its own as soon as you're back.
        </p>
        <p className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-zinc-500">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-zinc-400 opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-zinc-400" />
          </span>
          Waiting for a connection
        </p>
      </div>
    </section>
  );
}
