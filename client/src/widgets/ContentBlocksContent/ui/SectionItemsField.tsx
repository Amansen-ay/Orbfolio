import { useId } from "react";
import { Check } from "lucide-react";
import type { SectionChoice } from "../model/sectionChoice";

type SectionItemsFieldProps = {
  choices: SectionChoice[];
  value: string[];
  onChange: (keys: string[]) => void;
};

/** Checklist of the page's links and blocks: the ones ticked move under this section, in their page order. */
export function SectionItemsField({ choices, value, onChange }: SectionItemsFieldProps) {
  const id = useId();
  const picked = new Set(value);

  function toggle(key: string) {
    onChange(picked.has(key) ? value.filter((item) => item !== key) : [...value, key]);
  }

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <p id={id} className="text-sm font-medium text-zinc-800">
          What goes in this section
        </p>
        <span className="text-xs tabular-nums text-zinc-400">{value.length} selected</span>
      </div>
      {choices.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-200 px-3 py-4 text-center text-sm text-zinc-500">
          Add some links or blocks first, then pick them here.
        </p>
      ) : (
        <ul role="group" aria-labelledby={id} className="max-h-52 divide-y divide-zinc-100 overflow-y-auto rounded-lg border border-zinc-200">
          {choices.map((choice) => {
            const on = picked.has(choice.key);
            return (
              <li key={choice.key}>
                <label className={`flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors ${on ? "bg-orange-50/60" : "hover:bg-zinc-50"}`}>
                  <input type="checkbox" checked={on} onChange={() => toggle(choice.key)} className="peer sr-only" />
                  <span
                    aria-hidden
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-orange-500/40 ${
                      on ? "border-orange-500 bg-orange-500 text-white" : "border-zinc-300 bg-white"
                    }`}
                  >
                    {on && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 [&_img]:!h-4 [&_img]:!w-4 [&_svg]:h-4 [&_svg]:w-4">
                    {choice.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-zinc-900">{choice.name}</span>
                    <span className="block truncate text-xs text-zinc-500">
                      {choice.kind}
                      {choice.currentSection && ` · now in "${choice.currentSection}"`}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-1.5 text-xs text-zinc-500">Ticked items move under this section and keep their order. Items from another section move here.</p>
    </div>
  );
}
