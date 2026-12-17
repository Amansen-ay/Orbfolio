import type { ReactNode } from "react";

type PanelProps = {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  /** Remove the body padding, e.g. for edge-to-edge lists. */
  flush?: boolean;
  className?: string;
};

/** The dashboard's card: a header row with a divider, then the content. */
export function Panel({ title, description, action, children, flush, className = "" }: PanelProps) {
  return (
    <section className={`rounded-xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`}>
      <header className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>
          {description && <p className="mt-0.5 truncate text-xs text-zinc-500">{description}</p>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      </header>
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}
