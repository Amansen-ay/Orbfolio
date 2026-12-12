import { BarChart3, Eye, Globe, Link2, Zap } from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";
import { AppearanceFeatureCard } from "./AppearanceFeatureCard";

const SMALL_FEATURES = [
  {
    icon: Eye,
    title: "Live preview",
    text: "See every change on a phone preview as you make it, before anyone else does.",
  },
  {
    icon: Globe,
    title: "Publish when ready",
    text: "Keep your orbit private while you build. Publish or unpublish whenever you like.",
  },
  {
    icon: Zap,
    title: "Smart link icons",
    text: "Paste a URL and Orbfolio picks the right icon for GitHub, YouTube, LinkedIn and more.",
  },
];

export function Features() {
  return (
    <section id="features" className="relative scroll-mt-20 py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-500">Features</p>
          <h2 className="mt-3 text-4xl font-black tracking-tight text-zinc-900 sm:text-5xl">
            Built for people who make things
          </h2>
          <p className="mt-4 text-lg text-zinc-600">
            Developers, designers, creators and freelancers: show the world all your work
            from one link.
          </p>
        </div>

        <div className="mt-16 grid gap-5 lg:grid-cols-3">
          {/* Big card: links */}
          <div className="group relative overflow-hidden rounded-[28px] border border-orange-100 bg-white p-8 shadow-sm transition hover:shadow-xl hover:shadow-orange-500/5 lg:col-span-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
              <Link2 size={22} />
            </div>
            <h3 className="mt-5 text-2xl font-bold text-zinc-900">All your links, one place</h3>
            <p className="mt-2 max-w-md text-zinc-600">
              Add, edit, reorder, search and filter links from a clean dashboard. No more
              juggling bios across a dozen platforms.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                { icon: <FaGithub />, title: "GitHub", url: "github.com/alex" },
                { icon: <FaLinkedinIn />, title: "LinkedIn", url: "linkedin.com/in/alex" },
                { icon: <FaYoutube />, title: "YouTube", url: "youtube.com/@alex" },
                { icon: <FaInstagram />, title: "Instagram", url: "instagram.com/alex" },
              ].map((link, index) => (
                <div
                  key={link.title}
                  className="flex items-center gap-3 rounded-2xl border border-zinc-100 bg-zinc-50/70 px-4 py-3 transition duration-300 group-hover:translate-x-1"
                  style={{ transitionDelay: `${index * 50}ms` }}
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-zinc-800 shadow-sm">
                    {link.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-900">{link.title}</p>
                    <p className="truncate text-xs text-zinc-500">{link.url}</p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="ml-auto flex h-5 w-9 shrink-0 items-center rounded-full bg-orange-500 p-0.5"
                  >
                    <span className="h-4 w-4 translate-x-4 rounded-full bg-white shadow-sm" />
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Appearance card */}
          <AppearanceFeatureCard />

          {/* Analytics card */}
          <div className="rounded-[28px] border border-orange-100 bg-gradient-to-br from-orange-50 to-white p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
              <BarChart3 size={22} />
            </div>
            <h3 className="mt-5 text-2xl font-bold text-zinc-900">Know what works</h3>
            <p className="mt-2 text-zinc-600">
              Profile views and link clicks show you what your audience actually opens.
            </p>

            <div className="mt-8 flex h-24 items-end gap-2">
              {[35, 55, 42, 70, 58, 85, 100].map((height, index) => (
                <div
                  key={index}
                  className="flex-1 rounded-t-lg bg-gradient-to-t from-orange-500 to-yellow-300"
                  style={{ height: `${height}%`, opacity: 0.45 + index * 0.08 }}
                />
              ))}
            </div>
          </div>

          {/* Small features */}
          <div className="grid gap-5 sm:grid-cols-3 lg:col-span-2">
            {SMALL_FEATURES.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-[28px] border border-orange-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-500/5"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                  <Icon size={20} />
                </div>
                <h3 className="mt-4 text-lg font-bold text-zinc-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-zinc-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
