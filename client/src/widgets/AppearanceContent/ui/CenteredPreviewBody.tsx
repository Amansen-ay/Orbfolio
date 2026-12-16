import type { CSSProperties } from "react";
import { withAlpha, type ResolvedProfile } from "../model/previewProfile";
import { PreviewAvatar } from "./PreviewAvatar";
import type { AppearanceColors } from "./TemplatePreviewPhone";
import { effectScale, type AppearanceOptions } from "@/shared/config/appearanceOptions";

export type CenteredVariant = "soft" | "gradient" | "glass" | "dusk";
type PreviewSize = "sm" | "lg" | "desktop";

type CenteredPreviewBodyProps = {
  variant: CenteredVariant;
  colors: AppearanceColors;
  data: ResolvedProfile;
  size: PreviewSize;
  options?: AppearanceOptions;
};

/** How many buttons each size has room for. Glass and Dusk also show social links as icons. */
const BUTTON_COUNT: Record<PreviewSize, number> = { sm: 3, lg: 4, desktop: 6 };

const SIZES = {
  sm: { pad: "px-3 pt-4 pb-3", avatar: "h-9 w-9", softAvatar: "h-12 w-12", name: "text-[11px]", sub: "text-[8px]", button: "h-6 text-[8px] gap-1.5 px-2", icon: 9, social: "h-4 w-4", socialIcon: 8, gap: "gap-1.5", grid: "" },
  lg: { pad: "px-4 pt-7 pb-3", avatar: "h-14 w-14", softAvatar: "h-20 w-20", name: "text-base", sub: "text-[11px]", button: "h-10 text-xs gap-2 px-3", icon: 14, social: "h-7 w-7", socialIcon: 12, gap: "gap-2", grid: "" },
  desktop: { pad: "px-10 pt-6 pb-3", avatar: "h-14 w-14", softAvatar: "h-16 w-16", name: "text-lg", sub: "text-[10px]", button: "h-9 text-[11px] gap-2 px-3", icon: 13, social: "h-7 w-7", socialIcon: 12, gap: "gap-2", grid: "mx-auto grid w-[440px] grid-cols-2" },
} as const;

/** Page background, text colors and button look for each style. */
function centeredTheme(variant: CenteredVariant, colors: AppearanceColors, options: AppearanceOptions = {}) {
  const strength = effectScale(options);
  const alpha = (base: number) => Math.round(Math.min(255, base * strength)).toString(16).padStart(2, "0");
  switch (variant) {
    case "gradient": {
      const end = options.gradientEnd ?? `color-mix(in srgb, ${colors.accent} 45%, #ffffff)`;
      const angle = options.gradientAngle === "diagonal" ? "135deg" : "180deg";
      return {
        background: { background: `linear-gradient(${angle}, ${colors.accent}, ${end})` },
        heading: "#ffffff",
        text: "rgba(255,255,255,0.85)",
        username: "#ffffff",
        button: { border: "1.5px solid rgba(255,255,255,0.85)", color: "#ffffff" } as CSSProperties,
        buttonClass: "rounded-[var(--pp-btn-radius,0.375rem)] font-semibold",
        madeWith: "rgba(255,255,255,0.75)",
        blobAlpha: alpha,
      };
    }
    case "glass":
      return {
        background: { backgroundColor: colors.background },
        heading: "#18181b",
        text: colors.text,
        username: colors.username,
        button: { backgroundColor: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.8)", color: "#27272a" } as CSSProperties,
        buttonClass: "rounded-[var(--pp-btn-radius,9999px)] font-semibold uppercase tracking-wider backdrop-blur-md shadow-sm",
        madeWith: "#a1a1aa",
        blobAlpha: alpha,
      };
    case "dusk":
      return {
        background: {
          background: `radial-gradient(circle at 50% 0%, ${withAlpha(colors.accent, alpha(0x55))}, transparent 60%), color-mix(in srgb, ${colors.background} 6%, #0b0b0e)`,
        },
        heading: "#ffffff",
        text: "rgba(255,255,255,0.7)",
        username: colors.username,
        button: { backgroundColor: colors.accent, color: "#ffffff" } as CSSProperties,
        buttonClass: "rounded-[var(--pp-btn-radius,0.75rem)] font-semibold",
        madeWith: "rgba(255,255,255,0.55)",
        blobAlpha: alpha,
      };
    default:
      return {
        background: {
          background: `radial-gradient(circle at 50% 0%, ${withAlpha(colors.accent, "22")}, transparent 60%), ${colors.background}`,
        },
        heading: "#18181b",
        text: colors.text,
        username: colors.username,
        button: { backgroundColor: "#ffffff", color: "#18181b", boxShadow: "0 4px 14px rgba(0,0,0,0.07)" } as CSSProperties,
        buttonClass: "rounded-[var(--pp-btn-radius,1rem)] font-semibold border border-zinc-100",
        madeWith: "#a1a1aa",
        blobAlpha: alpha,
      };
  }
}

/**
 * Preview for the centered styles (Soft Pill, Gradient Glow, Frosted Glass, Dusk), on a phone
 * ("sm"/"lg") or a desktop browser ("desktop"). Mirrors CenteredProfileLayout on the public page.
 */
export function CenteredPreviewBody({ variant, colors, data, size, options = {} }: CenteredPreviewBodyProps) {
  const s = SIZES[size];
  const theme = centeredTheme(variant, colors, options);
  const showsSocialIcons = (variant === "glass" || variant === "dusk") && options.showSocials !== false;
  const socialLinks = showsSocialIcons ? data.links.filter((link) => link.social).slice(0, 4) : [];
  const buttons = (showsSocialIcons ? data.links.filter((link) => !link.social) : data.links).slice(0, BUTTON_COUNT[size]);
  const isSmall = size === "sm";

  const socialRow = socialLinks.length > 0 && (
    <div className={`flex justify-center ${variant === "dusk" ? (isSmall ? "mt-2.5 gap-2.5" : "mt-4 gap-4") : isSmall ? "mt-1.5 gap-1" : "mt-2.5 gap-1.5"}`}>
      {socialLinks.map(({ icon: Icon, label }, index) =>
        variant === "dusk" ? (
          <Icon key={`${label}-${index}`} size={s.socialIcon + 4} color="#ffffff" />
        ) : (
          <span
            key={`${label}-${index}`}
            className={`flex items-center justify-center rounded-full border ${s.social}`}
            style={{ borderColor: theme.heading, color: theme.heading }}
          >
            <Icon size={s.socialIcon} />
          </span>
        )
      )}
    </div>
  );

  return (
    <div className="relative flex h-full flex-col overflow-hidden text-center" style={theme.background}>
      {/* Frosted Glass: soft color blobs behind everything */}
      {variant === "glass" && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -left-[20%] top-[8%] h-[45%] w-[75%] rounded-full blur-2xl" style={{ backgroundColor: withAlpha(colors.accent, theme.blobAlpha(0x55)) }} />
          <div className="absolute -right-[25%] top-[40%] h-[45%] w-[75%] rounded-full blur-2xl" style={{ backgroundColor: withAlpha(colors.username, theme.blobAlpha(0x40)) }} />
          <div className="absolute bottom-[-10%] left-[10%] h-[35%] w-[70%] rounded-full blur-2xl" style={{ backgroundColor: withAlpha(colors.accent, theme.blobAlpha(0x30)) }} />
        </div>
      )}

      <div className={`relative flex h-full flex-col ${s.pad}`}>
        <PreviewAvatar
          src={data.avatar}
          borderColor={variant === "dusk" ? colors.accent : variant === "soft" ? "transparent" : "rgba(255,255,255,0.85)"}
          className={`mx-auto ${variant === "soft" ? `${s.softAvatar} border-0 shadow-md` : s.avatar}`}
        />

        {variant === "soft" ? (
          <>
            <h2 className={`mt-2 truncate font-black ${s.name}`} style={{ color: theme.heading }}>@{data.username}</h2>
            {data.bio && <p className={`truncate ${s.sub}`} style={{ color: theme.text }}>{data.bio}</p>}
          </>
        ) : (
          <>
            <h2 className={`mt-2 truncate font-bold ${s.name}`} style={{ color: theme.heading }}>{data.name}</h2>
            <p className={`truncate font-medium ${s.sub}`} style={{ color: theme.username }}>@{data.username}</p>
            {!isSmall && data.bio && (
              <p className={`mx-auto mt-1 line-clamp-2 max-w-[90%] ${s.sub}`} style={{ color: theme.text }}>{data.bio}</p>
            )}
          </>
        )}

        {variant === "glass" && socialRow}

        <div className={`${isSmall ? "mt-2.5" : "mt-4"} ${s.grid || "flex flex-col"} ${s.gap}`}>
          {buttons.map(({ icon: Icon, label }, index) => (
            <div
              key={`${label}-${index}`}
              className={`relative flex shrink-0 items-center justify-center ${s.button} ${theme.buttonClass}`}
              style={theme.button}
            >
              {variant === "soft" ? (
                <span
                  className={`absolute left-1.5 flex items-center justify-center rounded-lg ${isSmall ? "h-4 w-4" : "h-7 w-7"}`}
                  style={{ backgroundColor: withAlpha(colors.accent, "1a"), color: colors.accent }}
                >
                  <Icon size={s.icon - 2} />
                </span>
              ) : (
                <Icon size={s.icon} className="absolute left-3 opacity-90" />
              )}
              <span className="truncate px-5">{label}</span>
            </div>
          ))}
        </div>

        {variant === "dusk" && socialRow}

        {!isSmall && (
          <p className="mt-auto pt-2 text-[10px]" style={{ color: theme.madeWith }}>
            Made with <span className="font-semibold" style={{ color: variant === "gradient" ? "#ffffff" : colors.accent }}>Orbfolio</span>
          </p>
        )}
      </div>
    </div>
  );
}
