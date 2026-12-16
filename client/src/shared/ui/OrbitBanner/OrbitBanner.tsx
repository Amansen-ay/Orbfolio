type OrbitBannerProps = {
  /** Any CSS color, including a variable such as "var(--pp-accent)". */
  accent: string;
  className?: string;
};

// Rings as a share of the banner width, so the art looks the same at every size.
const RINGS = [18, 32, 48, 66, 86];

/**
 * The default Orbfolio banner: dark space with orbit rings, planets and an accent glow.
 * It fills its parent, which must be positioned (relative/absolute) and have a size.
 */
export function OrbitBanner({ accent, className = "" }: OrbitBannerProps) {
  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden bg-zinc-950 [container-type:inline-size] ${className}`}>
      <div
        className="absolute right-[-10%] top-1/2 h-[180%] w-[70%] -translate-y-1/2 rounded-full opacity-45 blur-3xl"
        style={{ background: accent }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:28px_28px] opacity-20" />

      {RINGS.map((size, index) => (
        <div
          key={size}
          className="absolute right-[18%] top-1/2 -translate-y-1/2 translate-x-1/2 rounded-full border"
          style={{
            width: `${size}cqw`,
            height: `${size}cqw`,
            borderColor: `rgba(255,255,255,${0.22 - index * 0.035})`,
          }}
        />
      ))}

      {/* Sun and planets */}
      <div
        className="absolute right-[18%] top-1/2 h-[7cqw] w-[7cqw] -translate-y-1/2 translate-x-1/2 rounded-full"
        style={{ background: accent, boxShadow: `0 0 4cqw ${accent}` }}
      />
      <div className="absolute right-[31%] top-[22%] h-[1.4cqw] w-[1.4cqw] rounded-full bg-white shadow-[0_0_10px_white]" />
      <div
        className="absolute right-[6%] top-[72%] h-[2cqw] w-[2cqw] rounded-full"
        style={{ background: accent, boxShadow: `0 0 12px ${accent}` }}
      />
      <div className="absolute right-[40%] top-[78%] h-[1cqw] w-[1cqw] rounded-full bg-white/70" />
    </div>
  );
}
