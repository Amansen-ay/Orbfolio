import { AtSign, Link2, Rocket } from "lucide-react";
import { PUBLIC_DOMAIN } from "@/shared/config/site";

const STEPS = [
  {
    icon: AtSign,
    title: "Claim your username",
    text: `Sign up and grab ${PUBLIC_DOMAIN}/you before someone else does.`,
  },
  {
    icon: Link2,
    title: "Build your orbit",
    text: "Add your photo, a short bio and every link that matters. Then pick a look.",
  },
  {
    icon: Rocket,
    title: "Share one link",
    text: "Publish and drop it in your bio, resume, email signature, anywhere.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-500">How it works</p>
          <h2 className="mt-3 text-4xl font-black tracking-tight text-zinc-900 sm:text-5xl">
            Launch in three steps
          </h2>
        </div>

        <div className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-6">
          {/* Connecting line */}
          <div className="absolute left-[16%] right-[16%] top-10 hidden border-t-2 border-dashed border-orange-200 md:block" />

          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <div key={title} className="relative flex flex-col items-center text-center">
              <div className="relative flex h-20 w-20 items-center justify-center rounded-[26px] bg-gradient-to-br from-yellow-300 via-orange-400 to-orange-600 text-white shadow-[0_20px_40px_rgba(249,115,22,0.35)]">
                <Icon size={30} />
                <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white ring-4 ring-[#FFF9F3]">
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-bold text-zinc-900">{title}</h3>
              <p className="mt-2 max-w-xs text-zinc-600">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
