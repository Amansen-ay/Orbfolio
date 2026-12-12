import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ScaleToFit } from "@/shared/ui/ScaleToFit";
import { PreviewPhone } from "./ui/PreviewPhone";
import { NextStepsPanel } from "./ui/NextStepsPanel";

// Natural size of the phone + decorative cards. It's scaled down to fit the window.
const STAGE_WIDTH = 440;
const STAGE_HEIGHT = 750;

const THEME_CARDS = [
  "left-[190px] top-[50px] rotate-[12deg] from-yellow-300 to-orange-400",
  "left-[200px] top-[110px] rotate-[20deg] from-orange-400 to-rose-500",
  "left-[190px] top-[180px] rotate-[22deg] from-pink-500 to-violet-600",
];

const DOTS = [
  "left-[0px] top-[90px] h-4 w-4 from-yellow-300 to-orange-500 float-fast",
  "left-[426px] top-[110px] h-3 w-3 from-purple-300 to-blue-500 float-medium",
  "left-[4px] top-[500px] h-3 w-3 from-red-300 to-pink-500 float-fast",
  "left-[410px] top-[680px] h-4 w-4 from-yellow-300 to-orange-500 float-slow",
];

export function ProfilePreviewPage() {
  const navigate = useNavigate();

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-gradient-to-br from-orange-50 via-white to-orange-100">
      {/* Header */}
      <header className="mx-auto flex w-full max-w-7xl shrink-0 items-center justify-between px-8 pt-5 lg:px-12">
        <h1 className="text-2xl font-black tracking-tight">
          <span className="text-slate-900">Orb</span>
          <span className="text-orange-500">folio</span>
        </h1>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/onboarding/finished")}
            className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            Back to Setup
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="flex h-11 items-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-semibold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:bg-orange-600"
          >
            Go to Dashboard
            <ArrowRight size={17} />
          </button>
        </div>
      </header>

      {/* Main content */}
      <section className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 items-center gap-6 px-8 lg:px-12 xl:gap-10">
        {/* Left information */}
        <div className="hidden w-[320px] shrink-0 lg:block">
          <p className="text-sm font-bold uppercase tracking-[0.15em] text-orange-500">Profile Preview</p>

          <h2 className="mt-4 text-4xl font-black leading-[1.05] text-slate-900 xl:text-5xl">
            This is how your profile <span className="text-orange-500">looks!</span>
          </h2>

          <p className="mt-4 text-lg leading-8 text-slate-500">
            This is how others will see your Orbfolio when you share your profile.
          </p>

          <div className="mt-8 flex items-center gap-4 rounded-2xl border border-orange-100 bg-white/80 p-4 shadow-sm">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
              <LockKeyhole size={22} />
            </div>
            <div>
              <p className="font-semibold text-slate-900">This is a preview</p>
              <p className="mt-1 text-sm text-slate-500">Your profile is ready for you to customise.</p>
            </div>
          </div>
        </div>

        {/* Phone + decoration, scaled to fit */}
        <div className="relative h-full min-w-0 flex-1 py-3">
          {/* Glow sits outside the scaled stage so it isn't clipped into a visible box */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-200/40 blur-[100px]" />

          <ScaleToFit width={STAGE_WIDTH} height={STAGE_HEIGHT}>

            {/* Theme cards behind the phone */}
            {THEME_CARDS.map((className) => (
              <div
                key={className}
                className={`absolute h-[440px] w-[220px] rounded-[32px] bg-gradient-to-br shadow-xl ${className}`}
              />
            ))}

            {DOTS.map((className) => (
              <div key={className} className={`absolute rounded-full bg-gradient-to-br shadow-lg ${className}`} />
            ))}

            <div className="absolute left-[20px] top-[5px]">
              <PreviewPhone />
            </div>
          </ScaleToFit>
        </div>

        {/* Right: what to do next */}
        <div className="hidden w-[320px] shrink-0 xl:block">
          <NextStepsPanel />
        </div>
      </section>

    </main>
  );
}
