import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Check,
  Layers,
  ShieldCheck,
  Terminal,
  Zap,
} from "lucide-react";
import { LiveScanner } from "@/components/LiveScanner";
import { Navbar } from "@/components/Navbar";
import { NoiseComparison } from "@/components/NoiseComparison";
import { WaitlistForm } from "@/components/WaitlistForm";

const PRICING_TIERS = [
  {
    name: "Free",
    price: "$0",
    cadence: "/month",
    description: "Try semantic monitoring on your top 2 rivals.",
    features: [
      "2 competitor URLs tracked",
      "Weekly semantic check",
      "Weekly All-Clear email digest",
      "Free instant Markdown teardowns",
    ],
    cta: "Start Free",
    highlighted: false,
  },
  {
    name: "Starter",
    price: "$19",
    cadence: "/month",
    badge: "Most Popular",
    description: "Built for B2B SaaS founders and lean product marketers.",
    features: [
      "15 competitor URLs tracked",
      "Daily automated semantic checks",
      "Slack, Discord & Email alerts",
      "90-day pricing & copy diff history",
      "Zero false positives (noise stripped)",
    ],
    cta: "Lock Founding Rate ($9/mo)",
    highlighted: true,
  },
  {
    name: "Agency Pro",
    price: "$39",
    cadence: "/month",
    description: "For marketing, CRO, and GTM agencies tracking client rivals.",
    features: [
      "50 competitor URLs across clients",
      "Daily checks + instant high-impact alerts",
      "Client-ready Markdown & PDF reports",
      "Unlimited Slack & webhook destinations",
      "Priority selector health monitoring",
    ],
    cta: "Join Agency Beta",
    highlighted: false,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar active="home" />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-800/80 bg-grid-subtle">
        <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 max-w-3xl rounded-full bg-indigo-500/15 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300">
              <Zap className="h-3.5 w-3.5" />
              Zero-noise competitor intelligence for B2B SaaS &amp; Agencies
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Know the second a rival changes pricing—
              <span className="bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
                without noisy pixel alerts.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Visualping pings you over cookie banners. Enterprise intel tools cost $500/mo.
              RivalDiff extracts structured pricing tiers, feature gates, and headline shifts
              into crisp Slack &amp; email briefs starting at $19/mo.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="#early-access"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400"
              >
                Track 3 Competitors Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-6 py-3 text-sm font-semibold text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800"
              >
                Explore Live Dashboard
              </Link>
            </div>
          </div>

          {/* Embedded Working Scanner */}
          <div className="mt-14">
            <LiveScanner />
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-white">
              Structured Pricing &amp; Feature Diffs
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Automatically parses plan cards, price deltas (+34.5%), new tiers, and moved features like SSO or API limits.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-white">
              Weekly All-Clear Health Checks
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              CSS-selector scrapers break silently for months. RivalDiff sends a verified weekly All-Clear so you know monitors are alive.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Bell className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-white">
              Delivered Where Your Team Works
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Push high-impact alerts directly to Slack, Discord, or Email—or export clean Markdown teardowns for client decks.
            </p>
          </div>
        </div>
      </section>

      {/* Noisy vs Semantic Comparison */}
      <NoiseComparison />

      {/* Pricing Section */}
      <section id="pricing" className="border-t border-zinc-800/80 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Transparent Pricing
            </div>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Built for indie SaaS &amp; agency budgets.
            </h2>
            <p className="mt-3 text-sm text-zinc-400 sm:text-base">
              No sales calls, no $10,000 annual contracts. Start free and upgrade only when competitor tracking pays for itself.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`flex flex-col justify-between rounded-2xl border p-6 ${
                  tier.highlighted
                    ? "border-indigo-500/60 bg-indigo-950/20 shadow-xl shadow-indigo-950/30"
                    : "border-zinc-800 bg-zinc-900/50"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-white">{tier.name}</h3>
                    {tier.badge && (
                      <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-300">
                        {tier.badge}
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-mono text-4xl font-bold text-white">
                      {tier.price}
                    </span>
                    <span className="text-sm text-zinc-400">{tier.cadence}</span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-400">{tier.description}</p>

                  <ul className="mt-6 space-y-2.5 text-sm text-zinc-300">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="#early-access"
                  className={`mt-8 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    tier.highlighted
                      ? "bg-indigo-500 text-white hover:bg-indigo-400"
                      : "border border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800"
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Early Access / Validation Form */}
      <section className="mx-auto max-w-4xl px-4 pb-24 pt-6 sm:px-6">
        <WaitlistForm />
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/80 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-zinc-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-indigo-400" />
            <span>RivalDiff — Semantic Competitor Monitoring</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/demo" className="hover:text-zinc-300">
              Live Demo
            </Link>
            <Link href="#scanner" className="hover:text-zinc-300">
              Free Scanner
            </Link>
            <Link href="#early-access" className="hover:text-zinc-300">
              Early Access
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
