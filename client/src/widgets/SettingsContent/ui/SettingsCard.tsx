import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type SettingsCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  tone?: "default" | "danger";
  children: ReactNode;
};

/** One settings section: a heading on the left, its controls on the right (stacked on small screens). */
export function SettingsCard({ icon: Icon, title, description, tone = "default", children }: SettingsCardProps) {
  const danger = tone === "danger";
  return (
    <section
      className={`grid gap-5 rounded-2xl border bg-white p-6 shadow-sm md:grid-cols-[260px_minmax(0,1fr)] md:gap-8 ${
        danger ? "border-red-200" : "border-zinc-200"
      }`}
    >
      <div>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${danger ? "bg-red-50 text-red-600" : "bg-orange-50 text-orange-500"}`}
        >
          <Icon size={17} aria-hidden />
        </span>
        <h2 className={`mt-3 text-base font-bold ${danger ? "text-red-700" : "text-zinc-900"}`}>{title}</h2>
        <p className="mt-1 text-sm leading-6 text-zinc-500">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
