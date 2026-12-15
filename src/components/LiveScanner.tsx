"use client";

import { useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Globe,
  Loader2,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import { DEMO_COMPETITORS } from "@/lib/demo-data";
import { formatSnapshotTeardown } from "@/lib/engine/notifier";
import type { PageSnapshot } from "@/lib/engine/types";

export function LiveScanner() {
  const [mode, setMode] = useState<"url" | "html">("url");
  const [url, setUrl] = useState("https://linear.app/pricing");
  const [rawHtml, setRawHtml] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<PageSnapshot>(
    DEMO_COMPETITORS[0].currentSnapshot
  );
  const [markdown, setMarkdown] = useState<string>(
    formatSnapshotTeardown(DEMO_COMPETITORS[0].currentSnapshot)
  );
  const [sourceLabel, setSourceLabel] = useState<string>("Sample preset (PulseFlow)");
  const [copied, setCopied] = useState(false);

  async function handleScan(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "url" ? { url } : { url, html: rawHtml }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        source?: string;
        snapshot?: PageSnapshot;
        markdown?: string;
      };

      if (!res.ok || !data.snapshot) {
        setError(data.error || "Could not scan this page.");
      } else {
        setSnapshot(data.snapshot);
        setMarkdown(data.markdown || formatSnapshotTeardown(data.snapshot));
        setSourceLabel(data.source === "html" ? "Parsed pasted HTML" : "Live scan");
      }
    } catch {
      setError("Network error contacting scanner API.");
    } finally {
      setLoading(false);
    }
  }

  function loadPreset(index: number) {
    const comp = DEMO_COMPETITORS[index];
    setError(null);
    setSnapshot(comp.currentSnapshot);
    setMarkdown(formatSnapshotTeardown(comp.currentSnapshot));
    setUrl(comp.url);
    setSourceLabel(`Instant preset (${comp.name})`);
  }

  async function handleCopyMarkdown() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      id="scanner"
      className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 shadow-2xl shadow-black/40 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
            <Sparkles className="h-3.5 w-3.5" />
            Free Instant Pricing &amp; Positioning Scanner
          </div>
          <p className="mt-1 text-sm text-zinc-400">
            Paste any competitor pricing URL to extract structured tiers, prices, and positioning with noisy DOM stripped.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode("url")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
              mode === "url"
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            Live URL
          </button>
          <button
            type="button"
            onClick={() => setMode("html")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
              mode === "html"
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            Paste HTML
          </button>
        </div>
      </div>

      <form onSubmit={handleScan} className="mt-4 space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://competitor.com/pricing"
            className="w-full flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none ring-indigo-500/40 transition focus:border-indigo-500 focus:ring-2"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Scanning...
              </>
            ) : (
              "Extract Snapshot"
            )}
          </button>
        </div>

        {mode === "html" && (
          <textarea
            value={rawHtml}
            onChange={(e) => setRawHtml(e.target.value)}
            rows={4}
            placeholder="Paste raw page HTML here (useful if a competitor blocks automated fetches with bot challenges)..."
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-zinc-200 placeholder-zinc-500 outline-none focus:border-indigo-500"
          />
        )}
      </form>

      {/* Instant presets */}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-zinc-500">Or inspect instant examples:</span>
        {DEMO_COMPETITORS.map((comp, idx) => (
          <button
            key={comp.id}
            type="button"
            onClick={() => loadPreset(idx)}
            className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800"
          >
            {comp.name}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Structured Snapshot Result */}
      <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-950/90 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-semibold text-zinc-100">
                {snapshot.domain}
              </span>
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400 ring-1 ring-emerald-500/20">
                {sourceLabel}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                {snapshot.noiseFilteredCount} noisy DOM nodes stripped
              </span>
              <span className="font-mono">hash: {snapshot.contentHash}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied Markdown
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Teardown (.md)
              </>
            )}
          </button>
        </div>

        {/* Positioning & CTAs */}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/50 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Extracted Hero Positioning
            </div>
            <div className="mt-1.5 text-sm font-semibold text-zinc-100">
              {snapshot.heroHeadline || "No H1 headline detected"}
            </div>
            {snapshot.heroSubheadline && (
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                {snapshot.heroSubheadline}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/50 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Primary Calls-to-Action (GTM Signal)
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {snapshot.primaryCtas.length > 0 ? (
                snapshot.primaryCtas.map((cta) => (
                  <span
                    key={cta}
                    className="rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-300"
                  >
                    {cta}
                  </span>
                ))
              ) : (
                <span className="text-xs text-zinc-500">No explicit CTA buttons parsed</span>
              )}
            </div>
          </div>
        </div>

        {/* Extracted Pricing Tiers */}
        <div className="mt-4">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              <Tag className="h-3.5 w-3.5" />
              Structured Pricing Tiers ({snapshot.pricingTiers.length})
            </span>
            {snapshot.detectedPrices.length > 0 && (
              <span className="font-mono text-[11px] text-zinc-500">
                Prices detected: {snapshot.detectedPrices.slice(0, 5).join(", ")}
              </span>
            )}
          </div>

          {snapshot.pricingTiers.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {snapshot.pricingTiers.map((tier) => (
                <div
                  key={tier.name}
                  className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-zinc-100">
                        {tier.name}
                      </span>
                      {tier.badge && (
                        <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                          {tier.badge}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 font-mono text-lg font-bold text-white">
                      {tier.price}
                    </div>
                    {tier.features.length > 0 && (
                      <ul className="mt-2.5 space-y-1 text-xs text-zinc-400">
                        {tier.features.slice(0, 4).map((feat) => (
                          <li key={feat} className="flex items-start gap-1.5">
                            <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-zinc-500" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {tier.cta && (
                    <div className="mt-3 border-t border-zinc-800/80 pt-2 text-[11px] text-zinc-500">
                      CTA: <span className="text-zinc-300">{tier.cta}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/40 p-3.5 text-xs text-zinc-400">
              {snapshot.detectedPrices.length > 0
                ? `Detected standalone prices (${snapshot.detectedPrices.join(", ")}), though this page does not use standard HTML tier cards. RivalDiff still tracks price deltas via fallback extraction.`
                : "No explicit pricing tiers detected on this URL. Try pointing directly to the competitor's /pricing page."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
