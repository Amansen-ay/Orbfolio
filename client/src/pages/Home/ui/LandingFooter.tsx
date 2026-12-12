import { Link } from "react-router-dom";

export function LandingFooter() {
  return (
    <footer className="border-t border-orange-100">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 py-10 sm:flex-row lg:px-10">
        <div className="flex flex-col items-center gap-1 sm:items-start">
          <Link to="/" className="text-xl font-black tracking-tight">
            <span className="text-zinc-900">Orb</span>
            <span className="text-orange-500">folio</span>
          </Link>
          <p className="text-sm text-zinc-500">One link for everything you are.</p>
        </div>

        <nav className="flex flex-wrap justify-center gap-6 text-sm font-medium text-zinc-600">
          <a href="#features" className="hover:text-zinc-900">Features</a>
          <a href="#how-it-works" className="hover:text-zinc-900">How it works</a>
          <a href="#templates" className="hover:text-zinc-900">Templates</a>
          <Link to="/login" className="hover:text-zinc-900">Log in</Link>
          <Link to="/register" className="hover:text-zinc-900">Sign up</Link>
        </nav>

        <p className="text-sm text-zinc-400">© {new Date().getFullYear()} Orbfolio</p>
      </div>
    </footer>
  );
}
