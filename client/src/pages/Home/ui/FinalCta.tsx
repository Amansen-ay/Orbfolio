import { ClaimUsernameForm } from "./ClaimUsernameForm";

export function FinalCta() {
  return (
    <section className="px-6 pb-24 lg:px-10">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[40px] bg-zinc-900 px-8 py-20 text-center sm:px-16">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-orange-500/30 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-96 w-96 rounded-full bg-yellow-400/20 blur-[110px]" />

        {/* Decorative rings */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/10" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/5" />

        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-4xl font-black tracking-tight text-white sm:text-5xl">
            Your orbit is waiting.
            <br />
            <span className="text-orange-400">Launch it today.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-lg text-zinc-400">
            Claim your username now. It only takes a minute and it's free to start.
          </p>

          <div className="mt-10 flex justify-center">
            <ClaimUsernameForm dark />
          </div>
        </div>
      </div>
    </section>
  );
}
