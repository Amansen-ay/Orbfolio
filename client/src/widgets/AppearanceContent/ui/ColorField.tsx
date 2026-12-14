import { useState } from "react";

const HEX_PATTERN = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

const PRESET_COLORS = [
  "#f97316",
  "#ef4444",
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#ec4899",
  "#0f172a",
  "#64748b",
];

type ColorFieldProps = {
  label: string;
  description: string;
  value: string;
  onChange: (hex: string) => void;
};

export function ColorField({ label, description, value, onChange }: ColorFieldProps) {
  const [text, setText] = useState(value);

  const [syncedValue, setSyncedValue] = useState(value);

  // When the color changes from outside (a swatch, the picker, Reset), show it in the text box.
  if (value !== syncedValue) {
    setSyncedValue(value);
    setText(value);
  }

  function commitText(next: string) {
    setText(next);
    if (HEX_PATTERN.test(next)) {
      onChange(next);
    }
  }

  return (
    <div className="border-b border-zinc-100 py-4 last:border-b-0">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-zinc-800">{label}</p>
          <p className="text-xs text-zinc-400">{description}</p>
        </div>

        <div className="flex items-center gap-2">
          <label
            className="relative h-9 w-9 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-zinc-200"
            style={{ backgroundColor: HEX_PATTERN.test(text) ? text : value }}
          >
            <input
              type="color"
              value={value}
              onChange={(e) => commitText(e.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>

          <input
            type="text"
            value={text}
            onChange={(e) => commitText(e.target.value)}
            spellCheck={false}
            className="
              h-9
              w-24
              rounded-lg
              border
              border-zinc-200
              px-2
              text-sm
              font-medium
              uppercase
              text-zinc-700
              outline-none
              transition
              focus:border-orange-300
              focus:ring-2
              focus:ring-orange-100
            "
          />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        {PRESET_COLORS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => commitText(preset)}
            aria-label={`Use ${preset}`}
            className={`
              h-6
              w-6
              rounded-full
              border
              transition
              ${value.toLowerCase() === preset ? "border-zinc-900 ring-2 ring-offset-1 ring-zinc-300" : "border-zinc-200"}
            `}
            style={{ backgroundColor: preset }}
          />
        ))}
      </div>
    </div>
  );
}
