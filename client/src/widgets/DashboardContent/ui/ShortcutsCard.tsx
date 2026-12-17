import { Link } from "react-router-dom";
import { BarChart3, ChevronRight, Globe, LayoutGrid, LayoutTemplate, Palette, QrCode, type LucideIcon } from "lucide-react";
import { Panel } from "./Panel";

const SHORTCUTS: { title: string; description: string; icon: LucideIcon; to: string; soon?: boolean }[] = [
  { title: "Content blocks", description: "Videos, music, photos and text", icon: LayoutGrid, to: "/content" },
  { title: "Templates", description: "Pick a layout for phone and desktop", icon: LayoutTemplate, to: "/templates" },
  { title: "Appearance", description: "Colors, fonts and button style", icon: Palette, to: "/appearance" },
  { title: "Analytics", description: "Visitors, clicks and top links", icon: BarChart3, to: "/analytics" },
  { title: "QR code", description: "Share your page offline", icon: QrCode, to: "/qr", soon: true },
  { title: "Custom domain", description: "Use your own domain name", icon: Globe, to: "/domains", soon: true },
];

export function ShortcutsCard() {
  return (
    <Panel title="Shortcuts" flush>
      <ul className="divide-y divide-zinc-100">
        {SHORTCUTS.map(({ title, description, icon: Icon, to, soon }) => (
          <li key={to}>
            <Link to={to} className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-zinc-50">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600">
                <Icon size={15} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-sm font-medium text-zinc-900">
                  {title}
                  {soon && <span className="rounded bg-zinc-100 px-1.5 py-px text-[10px] font-medium text-zinc-500">Soon</span>}
                </span>
                <span className="block truncate text-xs text-zinc-500">{description}</span>
              </span>
              <ChevronRight size={16} className="shrink-0 text-zinc-300 transition-colors group-hover:text-zinc-600" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
