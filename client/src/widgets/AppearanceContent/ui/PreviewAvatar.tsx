import logo from "@/shared/assets/logo.png";

/** The user's photo, or the Orbfolio logo when they have none. */
export function PreviewAvatar({ src, className, borderColor }: { src?: string; className: string; borderColor: string }) {
  return (
    <div
      className={`shrink-0 overflow-hidden rounded-[var(--pp-avatar-radius,9999px)] border-2 bg-white ${className}`}
      style={{ borderColor }}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <img src={logo} alt="" className="h-full w-full object-contain p-[18%]" />
      )}
    </div>
  );
}
