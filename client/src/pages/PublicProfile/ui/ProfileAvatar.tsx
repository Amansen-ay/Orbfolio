const ACCENT_GRADIENT =
  "bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pp-accent)_45%,white),var(--pp-accent))]";

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

type ProfileAvatarProps = {
  src?: string;
  name: string;
  /** Tailwind size classes for the photo, e.g. "h-32 w-32". */
  sizeClass?: string;
  /** Background behind the ring gap, so the photo stands out from what is around it. */
  gapClass?: string;
};

/** Photo (or initials) inside an accent-colored ring with a small gap. */
export function ProfileAvatar({ src, name, sizeClass = "h-32 w-32 text-4xl", gapClass = "bg-(--pp-bg)" }: ProfileAvatarProps) {
  return (
    <div
      className={`rounded-[var(--pp-avatar-radius,9999px)] ${ACCENT_GRADIENT} p-[3px] shadow-[0_20px_50px_color-mix(in_srgb,var(--pp-accent)_35%,transparent)]`}
    >
      <div className={`rounded-[var(--pp-avatar-radius,9999px)] p-1.5 ${gapClass}`}>
        <div
          className={`flex items-center justify-center overflow-hidden rounded-[var(--pp-avatar-radius,9999px)] ${ACCENT_GRADIENT} font-black text-(--pp-on-accent) ${sizeClass}`}
        >
          {src ? <img src={src} alt={name} className="h-full w-full object-cover" /> : initialsOf(name)}
        </div>
      </div>
    </div>
  );
}
