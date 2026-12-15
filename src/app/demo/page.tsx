import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DemoDashboard } from "@/components/DemoDashboard";
import { Navbar } from "@/components/Navbar";

export const metadata = {
  title: "Live Demo — RivalDiff Competitor Monitor",
  description:
    "Explore semantic competitor pricing diffs, Slack alert previews, and simulate a live pricing change.",
};

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar active="demo" />
      <div className="border-b border-zinc-800/80 bg-zinc-900/30">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-zinc-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Landing &amp; Live Scanner
            </Link>
            <h1 className="mt-1.5 text-xl font-bold text-white sm:text-2xl">
              Interactive Competitor Monitor Demo
            </h1>
            <p className="mt-0.5 text-xs text-zinc-400 sm:text-sm">
              Inspect 5 pre-loaded B2B SaaS monitors, preview Slack alerts, or open the <span className="text-indigo-300">Simulate Diff</span> tab to test our engine live.
            </p>
          </div>

          <Link
            href="/#early-access"
            className="rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400 sm:text-sm"
          >
            Track Your Own Competitors Free
          </Link>
        </div>
      </div>

      <DemoDashboard />
    </div>
  );
}
