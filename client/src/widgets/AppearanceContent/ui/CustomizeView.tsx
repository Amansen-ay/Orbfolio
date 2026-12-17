import { Link } from "react-router-dom";
import { useState, type ReactNode } from "react";
import {
  ChevronRight,
  LayoutGrid,
  Rows3,
  Monitor,
  Smartphone,
  Check,
  Loader2,
  LayoutTemplate,
  Palette,
  RotateCcw,
  Type,
} from "lucide-react";
import { ScaleToFit } from "@/shared/ui/ScaleToFit";
import {
  FONTS,
  MAX_BANNER_TEXT_LENGTH,
  THEME_PRESETS,
  socialStyle,
  type AppearanceOptions,
} from "@/shared/config/appearanceOptions";
import { ColorField } from "./ColorField";
import { DevicePreview } from "./DevicePreview";
import { BannerField } from "./BannerField";
import type { AppearanceColors, PreviewProfile } from "./TemplatePreviewPhone";
import { COLOR_FIELDS, TEMPLATES_BY_DEVICE } from "../model/templates";
import { PREVIEW_BOX, type AnyTemplate, type Device } from "../model/devices";
import { photoBackground } from "@/shared/config/photoTemplates";

type CustomizeViewProps = {
  device: Device;
  onDeviceChange: (device: Device) => void;
  template: AnyTemplate;
  /** The template differs from the one the page uses; saving applies it. */
  isNewTemplate: boolean;
  colors: AppearanceColors;
  options: AppearanceOptions;
  profile: PreviewProfile;
  banner?: string;
  onBannerChange: (url: string | undefined) => void;
  onColorsChange: (colors: AppearanceColors) => void;
  onOptionsChange: (patch: Partial<AppearanceOptions>) => void;
  onReset: () => void;
  canReset: boolean;
  /** True when the draft differs from what is saved. */
  isDirty: boolean;
  isSaving: boolean;
  error?: string;
  onSave: () => void;
  /** Throw away the draft. */
  onDiscard: () => void;
  /** Go to the Templates page. */
  onChangeTemplate: () => void;
  /** Opens the page layout editor (where content blocks sit between links). */
  onOpenLayout: () => void;
};

const DEVICES: { id: Device; label: string; icon: typeof Smartphone }[] = [
  { id: "phone", label: "Phone", icon: Smartphone },
  { id: "desktop", label: "Desktop", icon: Monitor },
];

type Tab = "design" | "colors" | "content";

const TABS: { id: Tab; label: string; icon: typeof Palette }[] = [
  { id: "design", label: "Design", icon: LayoutTemplate },
  { id: "colors", label: "Colors", icon: Palette },
  { id: "content", label: "Content", icon: Type },
];

/** Centered templates have no location line. */
const NO_LOCATION: AnyTemplate[] = ["soft", "gradient", "glass", "dusk", "backdrop", "sunlit", "boutique", "marble"];
/** Templates with a row (or, on Bento, a tile) of social icons, where social links can show as icons, rows or both. */
const SOCIAL_ROW: AnyTemplate[] = ["special", "glass", "dusk", "split", "backdrop", "sunlit", "boutique", "marble", "bento"];
/** Templates that show social links both ways unless the owner picks. */
const SOCIAL_BOTH_DEFAULT: AnyTemplate[] = ["special", "split"];

/** Full editor for one template: a full-size live preview on the left, grouped controls on the right. */
export function CustomizeView(props: CustomizeViewProps) {
  const {
    device,
    template,
    colors,
    options,
    profile,
    banner,
    onReset,
    canReset,
    isDirty,
    isSaving,
    error,
    onSave,
    onDeviceChange,
    isNewTemplate,
    onDiscard,
    onChangeTemplate,
  } = props;
  const [tab, setTab] = useState<Tab>("design");
  const templates = TEMPLATES_BY_DEVICE[device];
  const info = templates.find((item) => item.id === template) ?? templates[0];
  const box = PREVIEW_BOX[device];

  return (
    <div className="stagger-in flex flex-col gap-4">
      {/* Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {/* Device switch: each device has its own template */}
          <div role="radiogroup" aria-label="Device" className="flex gap-1 rounded-xl border border-zinc-200 bg-white p-1">
            {DEVICES.map(({ id, label, icon: Icon }) => {
              const isActive = id === device;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  onClick={() => onDeviceChange(id)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold transition ${
                    isActive ? "bg-orange-500 text-white shadow-sm" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                  }`}
                >
                  <Icon size={15} />
                  {label}
                </button>
              );
            })}
          </div>

          <p className="min-w-0 truncate text-sm text-zinc-500">
            Customizing <span className="font-semibold text-zinc-900">{info.name}</span>
            {isNewTemplate ? (
              <span className="ml-2 rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-600">
                New template · save to apply
              </span>
            ) : (
              isDirty && <span className="ml-2 text-xs font-medium text-orange-500">Unsaved changes</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onChangeTemplate}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-700 transition hover:border-orange-200 hover:bg-orange-50"
          >
            <LayoutGrid size={15} />
            Change template
          </button>
          <button
            type="button"
            onClick={onReset}
            disabled={!canReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <RotateCcw size={14} />
            Reset
          </button>
          <button
            type="button"
            onClick={onDiscard}
            disabled={!isDirty || isSaving}
            className="inline-flex h-9 items-center rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-40 disabled:hover:bg-white"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={!isDirty || isSaving}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50 disabled:hover:bg-orange-500"
          >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      {/* Fixed height so the template shows at full size; the page scrolls instead of shrinking it */}
      <div className="flex flex-col gap-5 lg:h-[720px] lg:flex-row">
        {/* Preview */}
        <section className="relative h-[720px] min-w-0 flex-1 overflow-hidden rounded-3xl border border-zinc-200 bg-[#FFF9F3]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(24,24,27,0.07)_1px,transparent_1px)] [background-size:18px_18px]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 h-[60%] w-[40%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
            style={{ backgroundColor: `${colors.accent}26` }}
          />
          <div
            className={`absolute inset-0 ${device === "desktop" ? "p-6" : "py-5"}`}
          >
            <ScaleToFit width={box.width} height={box.height} maxScale={1.6}>
              <DevicePreview
                device={device}
                template={template}
                colors={colors}
                options={options}
                profile={profile}
                banner={banner}
              />
            </ScaleToFit>
          </div>
          <span className="absolute left-4 top-4 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-zinc-500 shadow-sm backdrop-blur">
            Live preview
          </span>
        </section>

        {/* Controls */}
        <aside className="flex h-[720px] w-full shrink-0 flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm lg:w-[400px]">
          <div
            role="tablist"
            aria-label="Customize"
            className="m-3 grid grid-cols-3 gap-1 rounded-xl bg-zinc-100 p-1"
          >
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition ${
                  tab === id
                    ? "bg-white text-zinc-900 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            className="min-h-0 flex-1 overflow-y-auto px-5 pb-6"
          >
            {tab === "design" && <DesignTab {...props} />}
            {tab === "colors" && <ColorsTab {...props} />}
            {tab === "content" && <ContentTab {...props} />}
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ---------- Tabs ---------- */

function DesignTab({
  device,
  template,
  colors,
  options,
  banner,
  onBannerChange,
  onOptionsChange,
}: CustomizeViewProps) {
  return (
    <>
      {/* Only Split Showcase has a banner */}
      {device === "desktop" && template === "split" && (
        <>
          <BannerField
            value={banner}
            accent={colors.accent}
            onChange={onBannerChange}
          />
          <div className="border-b border-zinc-100 py-4">
            <TextOption
              label="Headline"
              placeholder={`Hey, I'm ${"{first name}"}!`}
              value={options.bannerText ?? ""}
              maxLength={MAX_BANNER_TEXT_LENGTH}
              onChange={(value) =>
                onOptionsChange({
                  bannerText: value.trim() ? value : undefined,
                })
              }
            />
          </div>
        </>
      )}

      {(template === "backdrop" || template === "sunlit" || template === "boutique") && (
        <BannerField
          title={template === "boutique" ? "Cover photo" : "Background photo"}
          hint={template === "boutique" ? "The slanted photo at the top." : "Fills your whole page behind everything."}
          aspectClass={template === "boutique" ? "aspect-[3/1]" : "aspect-[16/9]"}
          value={options.backgroundImage}
          accent={colors.accent}
          fallback={<div className="absolute inset-0" style={photoBackground(template, colors.accent)} />}
          onChange={(url) => onOptionsChange({ backgroundImage: url })}
        />
      )}

      {(template === "backdrop" || template === "sunlit" || template === "marble") && (
        <Group
          title={template === "marble" ? "Color intensity" : "Photo dimming"}
          hint={template === "marble" ? "How bold the swirled colors are." : "Darkens the photo so text stays readable."}
        >
          <Segmented
            value={options.effectStrength ?? "medium"}
            onChange={(effectStrength) => onOptionsChange({ effectStrength })}
            items={[
              { id: "subtle", label: "Subtle" },
              { id: "medium", label: "Medium" },
              { id: "strong", label: "Strong" },
            ]}
          />
        </Group>
      )}

      {template === "special" && (
        <Group title="Header" hint="The card behind your photo and name.">
          <Segmented
            value={options.headerStyle ?? "gradient"}
            onChange={(headerStyle) => onOptionsChange({ headerStyle })}
            items={[
              { id: "gradient", label: "Gradient" },
              { id: "solid", label: "Solid" },
              { id: "tint", label: "Soft tint" },
            ]}
          />
        </Group>
      )}

      {template === "gradient" && (
        <Group
          title="Gradient"
          hint="Starts with your accent color and fades into this one."
        >
          <Segmented
            value={options.gradientAngle ?? "vertical"}
            onChange={(gradientAngle) => onOptionsChange({ gradientAngle })}
            items={[
              { id: "vertical", label: "Top to bottom" },
              { id: "diagonal", label: "Diagonal" },
            ]}
          />
          <ColorField
            label="Fade to"
            description="The second color of the gradient."
            value={options.gradientEnd ?? "#ffffff"}
            onChange={(gradientEnd) =>
              onOptionsChange({ gradientEnd: gradientEnd.toLowerCase() })
            }
          />
        </Group>
      )}

      {(template === "glass" || template === "dusk") && (
        <Group
          title={template === "glass" ? "Color blobs" : "Glow"}
          hint="How strong the background effect is."
        >
          <Segmented
            value={options.effectStrength ?? "medium"}
            onChange={(effectStrength) => onOptionsChange({ effectStrength })}
            items={[
              { id: "subtle", label: "Subtle" },
              { id: "medium", label: "Medium" },
              { id: "strong", label: "Strong" },
            ]}
          />
        </Group>
      )}

      <Group title="Font" hint="Used for every piece of text on your page.">
        <div className="grid grid-cols-5 gap-2">
          {FONTS.map((font) => {
            const isSelected = (options.font ?? "sans") === font.id;
            return (
              <button
                key={font.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  onOptionsChange({
                    font: font.id === "sans" ? undefined : font.id,
                  })
                }
                className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 transition ${
                  isSelected
                    ? "border-orange-400 bg-orange-50 ring-2 ring-orange-100"
                    : "border-zinc-200 hover:border-zinc-300"
                }`}
              >
                <span
                  className="text-xl font-semibold text-zinc-900"
                  style={{ fontFamily: font.stack }}
                >
                  Aa
                </span>
                <span className="text-[10px] font-medium text-zinc-500">
                  {font.label}
                </span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Profile photo" hint="The shape of your picture.">
        <Segmented
          value={options.avatarShape ?? "circle"}
          onChange={(avatarShape) =>
            onOptionsChange({
              avatarShape: avatarShape === "circle" ? undefined : avatarShape,
            })
          }
          items={[
            { id: "circle", label: "Circle", preview: "rounded-full" },
            { id: "rounded", label: "Rounded", preview: "rounded-[28%]" },
            { id: "square", label: "Square", preview: "rounded-[10%]" },
          ]}
        />
      </Group>

      {template !== "editorial" && (
        <Group
          title={template === "bento" ? "Tile corners" : "Button corners"}
          hint="Leave on Template to keep its own look."
        >
          <Segmented
            value={options.buttonShape ?? "default"}
            onChange={(shape) =>
              onOptionsChange({
                buttonShape: shape === "default" ? undefined : shape,
              })
            }
            items={[
              { id: "default", label: "Template" },
              { id: "sharp", label: "Sharp", preview: "rounded-[3px]" },
              { id: "rounded", label: "Rounded", preview: "rounded-md" },
              { id: "pill", label: "Pill", preview: "rounded-full" },
            ]}
          />
        </Group>
      )}
    </>
  );
}

function ColorsTab({ colors, onColorsChange }: CustomizeViewProps) {
  return (
    <>
      <Group title="Themes" hint="One click sets all four colors.">
        <div className="grid grid-cols-4 gap-2">
          {THEME_PRESETS.map((preset) => {
            const isSelected = (
              Object.keys(preset.colors) as (keyof AppearanceColors)[]
            ).every(
              (key) =>
                preset.colors[key].toLowerCase() === colors[key].toLowerCase(),
            );
            return (
              <button
                key={preset.name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onColorsChange(preset.colors)}
                className={`overflow-hidden rounded-xl border text-left transition ${
                  isSelected
                    ? "border-orange-400 ring-2 ring-orange-100"
                    : "border-zinc-200 hover:border-zinc-300"
                }`}
              >
                <span
                  className="flex h-10 items-end gap-1 p-1.5"
                  style={{ backgroundColor: preset.colors.background }}
                >
                  <span
                    className="h-4 w-4 rounded-full"
                    style={{ backgroundColor: preset.colors.accent }}
                  />
                  <span
                    className="h-2.5 flex-1 rounded-full"
                    style={{
                      backgroundColor: preset.colors.text,
                      opacity: 0.5,
                    }}
                  />
                </span>
                <span className="block px-1.5 py-1 text-[10px] font-semibold text-zinc-600">
                  {preset.name}
                </span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Custom colors" hint="Pick a swatch or type a hex value.">
        {COLOR_FIELDS.map(({ key, label, description }) => (
          <ColorField
            key={key}
            label={label}
            description={description}
            value={colors[key]}
            onChange={(hex) => onColorsChange({ ...colors, [key]: hex })}
          />
        ))}
      </Group>
    </>
  );
}

function ContentTab({
  template,
  options,
  onOptionsChange,
  onOpenLayout,
}: CustomizeViewProps) {
  return (
    <>
      <Group title="Page layout" hint="Add links and blocks, put them in order and choose how each one looks.">
        <button
          type="button"
          onClick={onOpenLayout}
          className="group flex w-full items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 text-left transition-colors hover:border-orange-200 hover:bg-orange-50/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-100"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-600">
            <Rows3 size={16} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-zinc-900">Open page editor</span>
            <span className="block text-xs text-zinc-500">Links, headers, video, audio, images and text</span>
          </span>
          <ChevronRight size={16} className="shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </button>
      </Group>

      <Group title="Profile" hint="Choose what appears under your name.">
        <Toggle
          label="Bio"
          checked={options.showBio !== false}
          onChange={(on) =>
            onOptionsChange({ showBio: on ? undefined : false })
          }
        />
        {!NO_LOCATION.includes(template) && (
          <Toggle
            label="Location"
            checked={options.showLocation !== false}
            onChange={(on) =>
              onOptionsChange({ showLocation: on ? undefined : false })
            }
          />
        )}
        {SOCIAL_ROW.includes(template) && (
          <div className="py-3">
            <p className="text-sm font-medium text-zinc-900">Social links</p>
            <p className="mb-2.5 mt-0.5 text-xs leading-5 text-zinc-500">
              GitHub, Instagram, YouTube and other social profiles: as small icons, as rows like your other links, or both.
            </p>
            <Segmented
              value={socialStyle(options, SOCIAL_BOTH_DEFAULT.includes(template) ? "both" : "icons")}
              onChange={(socialLinks) => onOptionsChange({ socialLinks, showSocials: undefined })}
              items={[
                { id: "icons", label: "Icons" },
                { id: "rows", label: "Rows" },
                { id: "both", label: "Both" },
              ]}
            />
            {socialStyle(options, SOCIAL_BOTH_DEFAULT.includes(template) ? "both" : "icons") !== "icons" && (
              <p className="mt-2 text-xs leading-5 text-zinc-500">
                Rows appear where the links sit in your page, so they follow the section above them. To group them, open the{" "}
                <Link to="/appearance/layout" className="font-medium text-zinc-700 underline underline-offset-2 hover:text-zinc-900">
                  page editor
                </Link>{" "}
                and tick them in a section such as "My social handles".
              </p>
            )}
          </div>
        )}
      </Group>

      {(template === "bento" || template === "editorial") && (
        <Group title="Links" hint="How your links are laid out.">
          {template === "bento" && (
            <Toggle
              label="Feature your first link"
              description="Shows the top link as a big colored tile."
              checked={options.featuredLink !== false}
              onChange={(on) =>
                onOptionsChange({ featuredLink: on ? undefined : false })
              }
            />
          )}
          {template === "editorial" && (
            <Toggle
              label="Number the links"
              description="Puts 01, 02, 03 before each link."
              checked={options.numbering !== false}
              onChange={(on) =>
                onOptionsChange({ numbering: on ? undefined : false })
              }
            />
          )}
        </Group>
      )}

      <p className="mt-5 rounded-xl bg-zinc-50 px-3 py-2.5 text-xs leading-5 text-zinc-500">
        Your name, photo, bio and links come from your profile and the My Links
        page.
      </p>
    </>
  );
}

/* ---------- Building blocks ---------- */

function Group({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-zinc-100 py-4 last:border-b-0">
      <h3 className="text-sm font-bold text-zinc-900">{title}</h3>
      {hint && <p className="mt-0.5 text-xs text-zinc-500">{hint}</p>}
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function Segmented<T extends string>({
  value,
  items,
  onChange,
}: {
  value: T;
  items: { id: T; label: string; preview?: string }[];
  onChange: (id: T) => void;
}) {
  return (
    <div className="flex gap-1.5">
      {items.map((item) => {
        const isSelected = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(item.id)}
            className={`flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-xl border px-1 py-2 text-xs font-semibold transition ${
              isSelected
                ? "border-orange-400 bg-orange-50 text-orange-700 ring-2 ring-orange-100"
                : "border-zinc-200 text-zinc-600 hover:border-zinc-300"
            }`}
          >
            {item.preview && (
              <span
                className={`h-5 w-5 border-2 border-current ${item.preview}`}
              />
            )}
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span className="min-w-0">
        <span className="block text-sm font-medium text-zinc-800">{label}</span>
        {description && (
          <span className="block text-xs text-zinc-500">{description}</span>
        )}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-orange-500" : "bg-zinc-300"}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`}
        />
      </button>
    </label>
  );
}

function TextOption({
  label,
  value,
  placeholder,
  maxLength,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  maxLength: number;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-sm font-medium text-zinc-800">
        {label}
        <span className="text-[11px] font-normal text-zinc-400">
          {value.length}/{maxLength}
        </span>
      </span>
      <input
        type="text"
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
      />
    </label>
  );
}
