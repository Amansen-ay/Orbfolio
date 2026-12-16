// Ring diameters in px. They're centered on the avatar, which sits on the cover's bottom edge.
const RINGS = [190, 330, 490, 670, 870, 1090];

// Small "planets" riding some of the rings. Each ring spins at its own speed and direction.
const PLANETS = [
  { ring: 330, size: 8, angle: 35, duration: 38, reverse: false, color: "bg-(--pp-accent) shadow-[0_0_14px_var(--pp-accent)]" },
  { ring: 490, size: 6, angle: 200, duration: 55, reverse: true, color: "bg-[color-mix(in_srgb,var(--pp-accent)_55%,white)] shadow-[0_0_12px_var(--pp-accent)]" },
  { ring: 670, size: 10, angle: 310, duration: 70, reverse: false, color: "bg-(--pp-accent) shadow-[0_0_16px_var(--pp-accent)]" },
  { ring: 870, size: 5, angle: 140, duration: 90, reverse: true, color: "bg-[color-mix(in_srgb,var(--pp-accent)_55%,white)] shadow-[0_0_10px_var(--pp-accent)]" },
];

/** Dark cover with orbit rings around the avatar: the "orbit" in Orbfolio. Glows and planets use the page accent. */
export function OrbitCover() {
  return (
    <div className="absolute inset-x-0 top-0 h-56 overflow-hidden bg-zinc-950 sm:h-64" aria-hidden="true">
      {/* Warm light rising from behind the avatar */}
      <div className="absolute left-1/2 top-[calc(100%-10px)] h-[420px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--pp-accent)/25 blur-[90px]" />
      <div className="absolute left-1/2 top-[calc(100%-10px)] h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--pp-accent)/40 blur-3xl" />

      {/* Orbit rings, fading out as they get bigger */}
      {RINGS.map((diameter, index) => (
        <div
          key={diameter}
          className="absolute left-1/2 top-[calc(100%-10px)] -translate-x-1/2 -translate-y-1/2 rounded-full border"
          style={{
            width: diameter,
            height: diameter,
            borderColor: `rgba(255,255,255,${0.16 - index * 0.022})`,
            borderStyle: index % 2 === 1 ? "dashed" : "solid",
          }}
        />
      ))}

      {/* Planets: each sits on a rotating wrapper the size of its ring */}
      {PLANETS.map((planet) => (
        <div
          key={planet.ring}
          className="absolute left-1/2 top-[calc(100%-10px)]"
          style={{ width: 0, height: 0 }}
        >
          <div
            className="orbit-spin absolute"
            style={{
              width: planet.ring,
              height: planet.ring,
              left: -planet.ring / 2,
              top: -planet.ring / 2,
              rotate: `${planet.angle}deg`,
              animationDuration: `${planet.duration}s`,
              animationDirection: planet.reverse ? "reverse" : "normal",
            }}
          >
            <span
              className={`absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full ${planet.color}`}
              style={{ width: planet.size, height: planet.size }}
            />
          </div>
        </div>
      ))}

      {/* Soft fade into the page at the bottom edge */}
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-zinc-950/60 to-transparent" />
    </div>
  );
}
