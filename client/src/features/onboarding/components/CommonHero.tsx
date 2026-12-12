import { ScaleToFit } from "@/shared/ui/ScaleToFit";
import { OnboardingPhonePreview } from "./OnboardingPhonePreview";

// Natural size of the phone (plus room for the floating dots). It's scaled down to fit shorter screens.
const STAGE_WIDTH = 380;
const STAGE_HEIGHT = 620;

const DOTS = [
  "left-[330px] top-[40px] h-4 w-4 float-fast",
  "left-[360px] top-[200px] h-4 w-4 float-fast",
  "left-[0px] top-[330px] h-3 w-3 float-medium",
  "left-[350px] top-[520px] h-5 w-5 float-slow",
];

export function CommonHero() {
  return (
    <ScaleToFit width={STAGE_WIDTH} height={STAGE_HEIGHT} className="p-6">
      {DOTS.map((className) => (
        <div
          key={className}
          className={`absolute rounded-full bg-gradient-to-br from-yellow-300 to-orange-500 shadow-[0_0_18px_rgba(251,146,60,0.6)] ${className}`}
        />
      ))}

      {/* Phone */}
      <div className="absolute left-[40px] top-[20px] h-[580px] w-[300px] overflow-hidden rounded-[52px] border-[8px] border-slate-900 bg-white shadow-[0_40px_80px_rgba(15,23,42,0.15)]">
        {/* Dynamic Island */}
        <div className="absolute left-1/2 top-3 h-5 w-28 -translate-x-1/2 rounded-full bg-slate-900" />

        {/* Live preview of what the user has entered so far */}
        <OnboardingPhonePreview />
      </div>
    </ScaleToFit>
  );
}
