import { Link } from "react-router-dom";
import { Check, ChevronRight } from "lucide-react";

export type SetupStep = { id: string; label: string; description: string; done: boolean; to: string };

/** "Finish setting up" list. The parent hides it once every step is done. */
export function SetupChecklist({ steps }: { steps: SetupStep[] }) {
  const done = steps.filter((step) => step.done).length;
  const percent = Math.round((done / steps.length) * 100);

  return (
    <section className="rounded-xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">Finish setting up your page</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            {done} of {steps.length} done. Complete pages get more clicks.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="h-1.5 w-32 overflow-hidden rounded-full bg-zinc-100"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Setup progress"
          >
            <div className="h-full rounded-full bg-orange-500" style={{ width: `${percent}%` }} />
          </div>
          <span className="text-xs font-medium tabular-nums text-zinc-600">{percent}%</span>
        </div>
      </header>
      <ul className="divide-y divide-zinc-100">
        {steps.map((step) => (
          <li key={step.id}>
            <Link to={step.to} className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-zinc-50">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  step.done ? "border-green-600 bg-green-600 text-white" : "border-zinc-300 bg-white"
                }`}
              >
                {step.done && <Check size={12} strokeWidth={3} aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block text-sm font-medium ${step.done ? "text-zinc-400 line-through" : "text-zinc-900"}`}>{step.label}</span>
                {!step.done && <span className="block truncate text-xs text-zinc-500">{step.description}</span>}
              </span>
              {!step.done && <ChevronRight size={16} className="shrink-0 text-zinc-400 group-hover:text-zinc-700" aria-hidden />}
              <span className="sr-only">{step.done ? "Done" : "Not done"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
