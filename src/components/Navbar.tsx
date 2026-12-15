import Link from "next/link";
import { Activity, ArrowRight } from "lucide-react";

export function Navbar({ active = "home" }: { active?: "home" | "demo" }) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-zinc-100">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 ring-1 ring-indigo-400/40">
            <Activity className="h-4 w-4 text-indigo-400" />
          </div>
          <span className="text-base font-semibold tracking-tight">RivalDiff</span>
          <span className="hidden rounded-full border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-400 sm:inline-block">
            Beta
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-zinc-400 md:flex">
          <Link href="/#scanner" className="transition hover:text-zinc-100">
            Free Scanner
          </Link>
          <Link href="/#comparison" className="transition hover:text-zinc-100">
            Why Semantic
          </Link>
          <Link
            href="/demo"
            className={`transition hover:text-zinc-100 ${
              active === "demo" ? "font-medium text-indigo-400" : ""
            }`}
          >
            Live Demo
          </Link>
          <Link href="/#pricing" className="transition hover:text-zinc-100">
            Pricing
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/demo"
            className="hidden rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-sm font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800 sm:inline-flex"
          >
            Open Demo
          </Link>
          <Link
            href="/#early-access"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-400"
          >
            Track 3 Free
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
