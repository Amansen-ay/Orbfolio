import { Link2 } from "lucide-react";

/**
 * Shown on a phone preview that only uses the user's real links when there are none yet.
 * One look for every template: a frosted card over the empty space where the links would be.
 */
export function EmptyLinksNotice({ accent, isSmall }: { accent: string; isSmall: boolean }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 flex justify-center ${isSmall ? "top-[60%] px-3" : "top-[58%] px-5"}`}>
      <div
        className={`flex w-full flex-col items-center rounded-2xl border border-dashed border-zinc-300 bg-white/90 text-center shadow-[0_10px_30px_rgba(15,23,42,0.12)] backdrop-blur-md ${
          isSmall ? "px-2 py-2" : "px-4 py-4"
        }`}
      >
        <span
          className={`flex items-center justify-center rounded-full ${isSmall ? "h-5 w-5" : "h-9 w-9"}`}
          style={{ backgroundColor: `color-mix(in srgb, ${accent} 14%, white)`, color: accent }}
        >
          <Link2 size={isSmall ? 10 : 16} />
        </span>
        <p className={`font-bold text-zinc-900 ${isSmall ? "mt-1 text-[8px]" : "mt-2 text-sm"}`}>No links yet</p>
        {!isSmall && <p className="mt-0.5 text-[11px] leading-4 text-zinc-500">Links you turn on in My Links will show up here.</p>}
      </div>
    </div>
  );
}
