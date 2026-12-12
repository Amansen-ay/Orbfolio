import { Globe, MapPin } from "lucide-react";
import { FaGithub, FaTwitter, FaLinkedinIn, FaInstagram } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

export type TemplateVariant = "default" | "special";
export type PhoneSize = "sm" | "lg";

export type AppearanceColors = {
  background: string;
  accent: string;
  username: string;
  text: string;
};

type TemplatePreviewPhoneProps = {
  template: TemplateVariant;
  colors: AppearanceColors;
  size?: PhoneSize;
};

const FRAME_SIZE: Record<PhoneSize, { width: number; border: number; radius: number }> = {
  sm: { width: 168, border: 4, radius: 28 },
  lg: { width: 240, border: 5, radius: 38 },
};

function withAlpha(hex: string, alpha: string): string {
  const isShorthand = /^#([0-9A-Fa-f]{3})$/.test(hex);
  const normalized = isShorthand
    ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
    : hex;
  return `${normalized}${alpha}`;
}

export function TemplatePreviewPhone({ template, colors, size = "lg" }: TemplatePreviewPhoneProps) {
  const { width, border, radius } = FRAME_SIZE[size];
  const isSmall = size === "sm";

  return (
    <div
      className="relative aspect-[9/19] overflow-hidden shadow-lg"
      style={{
        width,
        borderWidth: border,
        borderStyle: "solid",
        borderColor: "#18181b",
        borderRadius: radius,
        backgroundColor: colors.background,
      }}
    >
      {template === "default" ? (
        <DefaultTemplateBody colors={colors} isSmall={isSmall} />
      ) : (
        <SpecialTemplateBody colors={colors} isSmall={isSmall} />
      )}
    </div>
  );
}

function DefaultTemplateBody({ colors, isSmall }: { colors: AppearanceColors; isSmall: boolean }) {
  return (
    <div className={isSmall ? "px-3 py-3" : "px-5 py-4"}>
      <div className="mb-3 flex justify-center">
        <div
          className="h-4 w-4 rounded-full border-[3px]"
          style={{ borderColor: colors.accent }}
        />
      </div>

      <div
        className={`mx-auto rounded-full border-2 bg-zinc-100 ${isSmall ? "h-10 w-10" : "h-16 w-16"}`}
        style={{ borderColor: colors.accent }}
      />

      <h2
        className={`mt-3 text-center font-bold text-zinc-900 ${isSmall ? "text-sm" : "text-xl"}`}
      >
        Aman demo
      </h2>

      <p
        className={`mt-1 text-center font-medium ${isSmall ? "text-[10px]" : "text-sm"}`}
        style={{ color: colors.username }}
      >
        @amandemo
      </p>

      {!isSmall && (
        <p className="mx-auto mt-4 max-w-[180px] text-center text-xs leading-5" style={{ color: colors.text }}>
          Passionate full stack developer
        </p>
      )}

      <div
        className={`flex items-center justify-center gap-1 ${isSmall ? "mt-2 text-[9px]" : "mt-4 text-xs"}`}
        style={{ color: colors.text }}
      >
        <MapPin size={isSmall ? 10 : 13} style={{ color: colors.accent }} />
        Uttar Pradesh, India
      </div>

      <div className={`flex flex-col gap-2 ${isSmall ? "mt-3" : "mt-5"}`}>
        <button
          className={`flex items-center justify-center gap-2 rounded-xl font-semibold text-white ${isSmall ? "h-7 text-[10px]" : "h-10 text-sm"}`}
          style={{ backgroundColor: colors.accent }}
        >
          <Globe size={isSmall ? 11 : 15} />
          Portfolio
        </button>

        <button
          className={`flex items-center justify-center gap-2 rounded-xl border font-medium text-zinc-700 ${isSmall ? "h-7 text-[10px]" : "h-10 text-sm"}`}
          style={{ borderColor: withAlpha(colors.accent, "55") }}
        >
          <FaGithub size={isSmall ? 11 : 15} />
          Github
        </button>
      </div>
    </div>
  );
}

function SpecialTemplateBody({ colors, isSmall }: { colors: AppearanceColors; isSmall: boolean }) {
  const socialIcons = [FaTwitter, FaGithub, FaLinkedinIn, FaInstagram];

  const links = [
    { icon: Globe, label: "My Portfolio" },
    { icon: FaGithub, label: "GitHub" },
    { icon: FaLinkedinIn, label: "LinkedIn" },
    { icon: FaTwitter, label: "Twitter" },
    { icon: MdEmail, label: "Contact Me" },
  ];

  const visibleLinks = isSmall ? links.slice(0, 3) : links;

  return (
    <div className={isSmall ? "px-2 py-3" : "px-5 py-4"}>
      <div className="flex justify-center">
        <div className={`rounded-full bg-zinc-900 ${isSmall ? "h-1.5 w-10" : "h-2 w-16"}`} />
      </div>

      <div className="mt-3 flex justify-center">
        <div
          className={`flex items-center justify-center rounded-full border-2 bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500 ${isSmall ? "h-8 w-8" : "h-12 w-12"}`}
          style={{ borderColor: withAlpha(colors.accent, "66") }}
        >
          <div className={`rounded-sm bg-zinc-900 ${isSmall ? "h-2.5 w-2.5" : "h-4 w-4"}`} />
        </div>
      </div>

      <h2
        className={`mt-2 text-center font-bold ${isSmall ? "text-xs" : "text-lg"}`}
        style={{ color: colors.text }}
      >
        Aman Sen
      </h2>

      {!isSmall && (
        <p className="mt-1 text-center text-xs leading-5 text-zinc-500">
          Building beautiful
          <br />
          digital experiences.
        </p>
      )}

      <div className={`flex items-center justify-center gap-3 ${isSmall ? "mt-2" : "mt-3"}`}>
        {socialIcons.map((Icon, i) => (
          <Icon key={i} size={isSmall ? 10 : 15} style={{ color: colors.username }} />
        ))}
      </div>

      <div className={`border-t border-zinc-100 ${isSmall ? "mt-2" : "mt-4"}`} />

      <div className={`flex flex-col ${isSmall ? "mt-2 gap-1.5" : "mt-4 gap-2.5"}`}>
        {visibleLinks.map(({ icon: Icon, label }) => (
          <div
            key={label}
            className={`flex items-center gap-2 rounded-lg border border-zinc-200 font-medium text-zinc-700 ${isSmall ? "h-6 px-2 text-[9px]" : "h-10 px-4 text-sm"}`}
          >
            <Icon size={isSmall ? 10 : 15} style={{ color: colors.accent }} />
            {label}
          </div>
        ))}
      </div>

      {!isSmall && (
        <p className="mt-4 text-center text-[11px] text-zinc-400">
          Made with <span className="font-semibold" style={{ color: colors.accent }}>Orbfolio</span>
        </p>
      )}
    </div>
  );
}
