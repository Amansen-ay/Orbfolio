import { Sparkles, Check } from "lucide-react";
import { ClaimUsernameForm } from "./ClaimUsernameForm";
import { HeroOrbit } from "./HeroOrbit";

const PERKS = ["Free to start", "No code needed", "Live in minutes"];

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-16 lg:pt-36 lg:pb-24">
      {/* Background blobs, same as the auth pages */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[550px] w-[550px] rounded-full bg-orange-300/40 blur-[180px]" />
      <div className="pointer-events-none absolute -right-32 top-40 h-[500px] w-[500px] rounded-full bg-yellow-300/40 blur-[180px]" />

      {/* Dotted grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
        style={{
          backgroundImage: "radial-gradient(rgba(234,88,12,0.25) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-6 lg:grid-cols-[1.05fr_1fr] lg:px-10">
        <div className="fade-up text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/70 px-4 py-1.5 text-xs font-semibold text-orange-600 backdrop-blur">
            <Sparkles size={14} />
            Your link-in-bio, reimagined
          </span>

          <h1 className="mt-6 text-5xl font-black leading-[1.02] tracking-tight text-zinc-900 sm:text-6xl xl:text-7xl">
            Everything you are,
            <br />
            <span className="bg-gradient-to-r from-orange-500 via-orange-600 to-rose-500 bg-clip-text text-transparent">
              in one orbit.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-zinc-600 lg:mx-0">
            Orbfolio pulls your portfolio, socials, projects and contact into a single
            page that looks like you. Share one link everywhere and let everything
            else orbit around it.
          </p>

          <div className="mt-9 flex justify-center lg:justify-start">
            <ClaimUsernameForm />
          </div>

          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 lg:justify-start">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-center gap-2 text-sm font-medium text-zinc-600">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                  <Check size={12} strokeWidth={3} />
                </span>
                {perk}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex justify-center">
          <div className="-my-28 scale-[0.6] sm:-my-10 sm:scale-[0.85] xl:my-0 xl:scale-100">
            <HeroOrbit />
          </div>
        </div>
      </div>
    </section>
  );
}
