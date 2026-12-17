import { Link } from "react-router-dom";
import { ArrowLeft, type LucideIcon } from "lucide-react";

type ComingSoonPageProps = {
  icon: LucideIcon;
  title: string;
  description: string;
};

// Placeholder for app pages that are linked already but not built yet. Rendered inside AppLayout.
export function ComingSoonPage({ icon: Icon, title, description }: ComingSoonPageProps) {
  return (
    <main className="stagger-in flex w-full items-center justify-center p-5 py-20">
      <div className="flex max-w-md flex-col items-center rounded-3xl border border-zinc-200 bg-white px-10 py-12 text-center shadow-sm">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
          <Icon size={26} />
        </span>
        <span className="mt-5 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
          Coming soon
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-zinc-900">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-500">{description}</p>
        <Link
          to="/dashboard"
          className="mt-7 inline-flex h-10 items-center gap-1.5 rounded-xl border border-zinc-200 px-4 text-sm font-semibold text-zinc-700 transition hover:border-orange-200 hover:bg-orange-50"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
