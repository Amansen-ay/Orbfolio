import type { ResolvedProfile } from "../model/previewProfile";
import { PreviewAvatar } from "./PreviewAvatar";
import type { AppearanceColors } from "./TemplatePreviewPhone";
import type { AppearanceOptions } from "@/shared/config/appearanceOptions";
import {
  MARBLE_INK,
  PHOTO_TEXT_SHADOW,
  hasLightText,
  photoBackground,
  photoButton,
  photoShade,
  type PhotoVariant,
} from "@/shared/config/photoTemplates";

type PreviewSize = "sm" | "lg" | "desktop";

type PhotoPreviewBodyProps = {
  variant: PhotoVariant;
  colors: AppearanceColors;
  data: ResolvedProfile;
  size: PreviewSize;
  options?: AppearanceOptions;
};

const BUTTON_COUNT: Record<PreviewSize, number> = { sm: 3, lg: 4, desktop: 4 };

const SIZES = {
  sm: { pad: "px-4 pt-5 pb-2", column: "w-full", avatar: "h-10 w-10", name: "text-[11px]", sub: "text-[7px]", button: "h-6 text-[8px] px-2", icon: 8, gap: "gap-1.5", social: 9, cover: "h-[86px]" },
  lg: { pad: "px-5 pt-9 pb-3", column: "w-full", avatar: "h-16 w-16", name: "text-[15px]", sub: "text-[10px]", button: "h-9 text-[11px] px-3", icon: 12, gap: "gap-2", social: 14, cover: "h-[130px]" },
  desktop: { pad: "px-6 pt-6 pb-2", column: "mx-auto w-[280px]", avatar: "h-14 w-14", name: "text-base", sub: "text-[9px]", button: "h-8 text-[10px] px-3", icon: 11, gap: "gap-1.5", social: 13, cover: "h-[110px]" },
} as const;

/**
 * Preview for the photo-style templates (Backdrop, Sunlit, Boutique, Marble), on a phone ("sm"/"lg")
 * or a desktop browser. Mirrors PhotoProfileLayout on the public page.
 */
export function PhotoPreviewBody({ variant, colors, data, size, options = {} }: PhotoPreviewBodyProps) {
  const s = SIZES[size];
  const isSmall = size === "sm";
  const socialLinks = options.showSocials === false ? [] : data.links.filter((link) => link.social).slice(0, 5);
  const buttons = data.links.filter((link) => !socialLinks.includes(link)).slice(0, BUTTON_COUNT[size]);
  const isBoutique = variant === "boutique";
  const isMarble = variant === "marble";
  const lightText = hasLightText(variant);
  const ink = lightText ? "#ffffff" : isMarble ? MARBLE_INK : "#18181b";
  const firstName = data.name.split(" ")[0];

  return (
    <div className="relative flex h-full flex-col overflow-hidden text-center" style={isBoutique ? { backgroundColor: colors.background } : undefined}>
      {/* Background: the whole page, or Boutique's slanted cover */}
      {isBoutique ? (
        <div
          aria-hidden
          className={`absolute inset-x-0 top-0 ${s.cover}`}
          style={{ ...photoBackground(variant, colors.accent, options), clipPath: "polygon(0 0, 100% 0, 100% 72%, 0 100%)" }}
        />
      ) : (
        <>
          <div aria-hidden className="absolute inset-0" style={photoBackground(variant, colors.accent, options)} />
          <div aria-hidden className="absolute inset-0" style={{ background: photoShade(variant, options) }} />
        </>
      )}

      <div
        className={`relative flex h-full flex-col ${isBoutique ? (isSmall ? "px-4 pt-12 pb-2" : size === "lg" ? "px-5 pt-[78px] pb-3" : "px-6 pt-14 pb-2") : s.pad}`}
        style={{ color: ink, textShadow: lightText ? PHOTO_TEXT_SHADOW : undefined }}
      >
        <div className={`flex flex-col items-center ${s.column}`}>
          <PreviewAvatar
            src={data.avatar}
            borderColor={isBoutique ? "#ffffff" : isMarble ? "rgba(255,255,255,0.9)" : `color-mix(in srgb, ${colors.accent} 55%, #ffffff)`}
            className={`${s.avatar} shadow-md`}
          />

          {isMarble ? (
            <>
              <p className={`mt-2 font-medium ${s.sub}`}>
                Welcome to{" "}
                <span className="rounded-[3px] px-1 py-px font-bold text-white" style={{ backgroundColor: MARBLE_INK }}>
                  {firstName}'s
                </span>{" "}
                site
              </p>
              <h2 className={`mt-1 font-black tracking-tight ${s.name}`}>See what I'm up to</h2>
            </>
          ) : isBoutique ? (
            <>
              <h2
                className={`mt-1.5 max-w-full truncate leading-tight ${isSmall ? "text-base" : "text-[26px]"}`}
                style={{ fontFamily: options.font ? undefined : '"Playfair Display", Georgia, serif' }}
              >
                {data.name}
              </h2>
              <p className={`font-semibold uppercase tracking-[0.25em] ${isSmall ? "text-[5px]" : "text-[7px]"}`} style={{ color: colors.text }}>
                @{data.username}
              </p>
            </>
          ) : (
            <h2 className={`mt-2 max-w-full truncate font-semibold ${s.name}`}>{data.name}</h2>
          )}

          {data.bio && (
            <p
              className={`mx-auto mt-1 line-clamp-2 max-w-[85%] leading-snug ${s.sub}`}
              style={{ color: lightText ? "rgba(255,255,255,0.92)" : isMarble ? "rgba(30,27,46,0.7)" : colors.text }}
            >
              {data.bio}
            </p>
          )}

          <div className={`flex w-full flex-col ${s.gap} ${isSmall ? "mt-2.5" : "mt-4"}`}>
            {buttons.map(({ icon: Icon, label }, index) => {
              const look = photoButton(variant, index, colors.accent);
              return (
                <div
                  key={`${label}-${index}`}
                  className={`relative flex shrink-0 items-center justify-center ${s.button} ${
                    isBoutique ? "font-semibold uppercase tracking-[0.14em]" : variant === "backdrop" ? "font-medium" : "font-semibold"
                  }`}
                  style={{ ...look.style, borderRadius: `var(--pp-btn-radius, ${look.radius})`, textShadow: "none" }}
                >
                  {!isBoutique && <Icon size={s.icon} className="absolute left-2.5 opacity-90" />}
                  <span className="truncate px-5">{label}</span>
                </div>
              );
            })}
          </div>

          {socialLinks.length > 0 && (
            <div className={`flex justify-center ${isSmall ? "mt-2.5 gap-2" : "mt-4 gap-3.5"}`}>
              {socialLinks.map(({ icon: Icon, label }, index) =>
                isBoutique ? (
                  <span
                    key={`${label}-${index}`}
                    className="flex items-center justify-center rounded-full bg-zinc-900 text-white"
                    style={{ width: s.social + 8, height: s.social + 8 }}
                  >
                    <Icon size={s.social - 3} />
                  </span>
                ) : (
                  <Icon key={`${label}-${index}`} size={s.social} color={ink} />
                )
              )}
            </div>
          )}
        </div>

        {!isSmall && (
          <p className="mt-auto pt-2 text-[9px]" style={{ opacity: 0.75 }}>
            Made with <span className="font-semibold" style={{ color: lightText || isMarble ? ink : colors.accent }}>Orbfolio</span>
          </p>
        )}
      </div>
    </div>
  );
}
