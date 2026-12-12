import type { ReactNode } from "react";
import {
  FaBehance,
  FaDribbble,
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaSpotify,
  FaYoutube,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import {
  TemplatePreviewPhone,
  type AppearanceColors,
} from "@/widgets/AppearanceContent/ui/TemplatePreviewPhone";

type OrbitItem = { angle: number; icon: ReactNode; className: string };

const INNER_ORBIT: OrbitItem[] = [
  { angle: 0, icon: <FaGithub />, className: "bg-zinc-900 text-white" },
  { angle: 90, icon: <FaInstagram />, className: "bg-gradient-to-br from-pink-500 to-orange-400 text-white" },
  { angle: 180, icon: <FaLinkedinIn />, className: "bg-[#0A66C2] text-white" },
  { angle: 270, icon: <FaYoutube />, className: "bg-red-500 text-white" },
];

const OUTER_ORBIT: OrbitItem[] = [
  { angle: 45, icon: <FaXTwitter />, className: "bg-white text-zinc-900" },
  { angle: 135, icon: <FaSpotify />, className: "bg-[#1DB954] text-white" },
  { angle: 225, icon: <FaDribbble />, className: "bg-pink-500 text-white" },
  { angle: 315, icon: <FaBehance />, className: "bg-[#1769FF] text-white" },
];

const HERO_COLORS: AppearanceColors = {
  background: "#ffffff",
  accent: "#f97316",
  username: "#f97316",
  text: "#18181b",
};

function OrbitRing({ items, radius, reverse = false }: { items: OrbitItem[]; radius: number; reverse?: boolean }) {
  return (
    <div
      className="orbit-spin absolute inset-0"
      style={{ animationDirection: reverse ? "reverse" : "normal" }}
    >
      {/* The visible ring */}
      <div
        className="absolute left-1/2 top-1/2 rounded-full border border-dashed border-orange-300/70"
        style={{ width: radius * 2, height: radius * 2, marginLeft: -radius, marginTop: -radius }}
      />

      {items.map((item) => (
        <div
          key={item.angle}
          className="absolute left-1/2 top-1/2 -ml-6 -mt-6 h-12 w-12"
          style={{ transform: `rotate(${item.angle}deg) translateX(${radius}px) rotate(${-item.angle}deg)` }}
        >
          <div
            className="orbit-counter h-full w-full"
            style={{ animationDirection: reverse ? "reverse" : "normal" }}
          >
            <div
              className={`flex h-full w-full items-center justify-center rounded-2xl text-xl shadow-[0_10px_30px_rgba(15,23,42,0.18)] ring-4 ring-white/70 ${item.className}`}
            >
              {item.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function HeroOrbit() {
  return (
    <div className="relative h-[580px] w-[580px]">
      {/* Glow */}
      <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-400/30 blur-[90px]" />

      <OrbitRing items={INNER_ORBIT} radius={200} />
      <OrbitRing items={OUTER_ORBIT} radius={275} reverse />

      {/* Phone: the real template renderer from the Appearance page */}
      <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-[38px] shadow-[0_40px_80px_rgba(15,23,42,0.25)]">
        <TemplatePreviewPhone template="special" colors={HERO_COLORS} size="lg" />
      </div>

      {/* Floating stat chip */}
      <div className="float-medium absolute bottom-16 left-0 z-20 rounded-2xl border border-orange-100 bg-white/90 px-4 py-3 shadow-[0_20px_40px_rgba(15,23,42,0.12)] backdrop-blur">
        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Link clicks</p>
        <p className="text-lg font-bold text-zinc-900">
          Tracked <span className="text-orange-500">live</span>
        </p>
      </div>

      <div className="float-slow absolute right-0 top-20 z-20 flex items-center gap-2 rounded-full border border-orange-100 bg-white/90 px-4 py-2.5 shadow-[0_20px_40px_rgba(15,23,42,0.12)] backdrop-blur">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]" />
        <span className="text-sm font-semibold text-zinc-800">Orbit published</span>
      </div>
    </div>
  );
}
