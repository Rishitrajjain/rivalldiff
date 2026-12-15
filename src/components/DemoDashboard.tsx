"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  FlaskConical,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { DEMO_COMPETITORS } from "@/lib/demo-data";
import { diffSnapshots } from "@/lib/engine/diff";
import { formatSlackPayload } from "@/lib/engine/notifier";
import type { PageSnapshot } from "@/lib/engine/types";

export function DemoDashboard() {
  const [selectedId, setSelectedId] = useState(DEMO_COMPETITORS[0].id);
  const [tab, setTab] = useState<"diff" | "tiers" | "slack" | "simulator">("diff");

  const active = useMemo(
    () => DEMO_COMPETITORS.find((c) => c.id === selectedId) ?? DEMO_COMPETITORS[0],
    [selectedId]
  );

  // Interactive Sandbox state for "Simulate a Competitor Change"
  const [simPrice, setSimPrice] = useState<string>("49");
  const [simHeadline, setSimHeadline] = useState<string>(
    "AI-powered enterprise platform built for global scale"
  );
  const [simRemoveSso, setSimRemoveSso] = useState<boolean>(true);
  const [simCtaToDemo, setSimCtaToDemo] = useState<boolean>(true);

  const simulatedReport = useMemo(() => {
    const base = active.previousSnapshot;
    const cloned: PageSnapshot = structuredClone(base);
    cloned.capturedAt = new Date().toISOString();
    cloned.contentHash = `sim_${simPrice}_${simRemoveSso}_${simCtaToDemo}_${simHeadline.length}`;

    if (cloned.pricingTiers.length >= 2) {
      const targetTier = cloned.pricingTiers[1];
      const parsed = Number.parseFloat(simPrice);
      if (Number.isFinite(parsed) && parsed >= 0) {
        targetTier.amount = parsed;
        targetTier.currency = targetTier.currency || "$";
        targetTier.price = `$${parsed}${targetTier.billingCadence ?? "/month"}`;
      }
      if (simRemoveSso) {
        targetTier.features = targetTier.features.filter(
          (f) => !/sso|saml/i.test(f)
        );
        targetTier.features.push("Priority onboarding SLA");
      }
      if (simCtaToDemo) {
        targetTier.cta = "Book a demo";
      }
    }

    if (simHeadline.trim()) {
      cloned.heroHeadline = simHeadline.trim();
    }

    return diffSnapshots(base, cloned);
  }, [active, simPrice, simHeadline, simRemoveSso, simCtaToDemo]);

  const currentReport = tab === "simulator" ? simulatedReport : active.diffReport;
  const slackPreview = useMemo(() => formatSlackPayload(currentReport), [currentReport]);

  const totalAlerts = DEMO_COMPETITORS.reduce(
    (sum, c) => sum + c.diffReport.changes.length,
    0
  );
  const totalNoiseFiltered = DEMO_COMPETITORS.reduce(
    (sum, c) => sum + c.currentSnapshot.noiseFilteredCount,
    0
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top KPI strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="text-xs text-zinc-400">Active Monitors</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">
              {DEMO_COMPETITORS.length}
            </span>
            <span className="text-xs text-emerald-400">100% healthy</span>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="text-xs text-zinc-400">Semantic Changes (7d)</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">{totalAlerts}</span>
            <span className="text-xs text-rose-400">High-signal only</span>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="text-xs text-zinc-400">Noisy DOM Nodes Ignored</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">{totalNoiseFiltered}</span>
            <span className="text-xs text-indigo-400">0 false alarms</span>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="text-xs text-zinc-400">Next Automated Check</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-lg font-bold text-white">08:00 UTC</span>
            <span className="text-xs text-zinc-400">Daily cron</span>
          </div>
        </div>
      </div>

      {/* Main workspace split */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left Rail: Tracked Competitors */}
        <aside className="space-y-2.5 lg:col-span-4">
          <div className="px-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Tracked Competitors
          </div>
          {DEMO_COMPETITORS.map((comp) => {
            const isSelected = comp.id === active.id;
            const hasChanges = comp.diffReport.status === "CHANGES_DETECTED";
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => setSelectedId(comp.id)}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? "border-indigo-500/60 bg-indigo-500/10"
                    : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-900"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-zinc-100">
                    {comp.name}
                  </span>
                  {hasChanges ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-300">
                      <AlertCircle className="h-3 w-3" />
                      {comp.diffReport.changes.length} shift
                      {comp.diffReport.changes.length === 1 ? "" : "s"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      All Clear
                    </span>
                  )}
                </div>
                <div className="mt-1 font-mono text-xs text-zinc-400">
                  {comp.currentSnapshot.domain}
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>{comp.category}</span>
                  <span>{comp.currentSnapshot.noiseFilteredCount} noisy nodes ignored</span>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Main Detail Pane */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">{active.name}</h2>
              <p className="mt-0.5 font-mono text-xs text-zinc-400">{active.url}</p>
            </div>

            <div className="inline-flex flex-wrap rounded-lg border border-zinc-800 bg-zinc-950 p-1 text-xs">
              <button
                type="button"
                onClick={() => setTab("diff")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                  tab === "diff"
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <TrendingUp className="h-3.5 w-3.5" />
                Semantic Diff
              </button>
              <button
                type="button"
                onClick={() => setTab("tiers")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                  tab === "tiers"
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Activity className="h-3.5 w-3.5" />
                Current Tiers
              </button>
              <button
                type="button"
                onClick={() => setTab("slack")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                  tab === "slack"
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Slack Preview
              </button>
              <button
                type="button"
                onClick={() => setTab("simulator")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                  tab === "simulator"
                    ? "bg-indigo-600 text-white"
                    : "text-indigo-300 hover:text-indigo-200"
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5" />
                Simulate Diff
              </button>
            </div>
          </div>

          {/* TAB 1: SEMANTIC DIFF */}
          {tab === "diff" && (
            <div className="mt-5 space-y-4">
              <div
                className={`rounded-xl border p-4 ${
                  active.diffReport.status === "ALL_CLEAR"
                    ? "border-emerald-500/30 bg-emerald-500/10"
                    : "border-rose-500/30 bg-rose-500/10"
                }`}
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Executive Summary
                </div>
                <p className="mt-1 text-sm font-medium text-white">
                  {active.diffReport.executiveSummary}
                </p>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  {active.diffReport.noiseIgnoredNote}
                </div>
              </div>

              {active.diffReport.changes.length === 0 ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
                  <h3 className="mt-3 text-sm font-semibold text-white">
                    Verified All-Clear
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400">
                    Pricing tiers, feature packaging, hero positioning, and CTAs are unchanged since last week.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {active.diffReport.changes.map((chg) => (
                    <div
                      key={chg.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                              chg.severity === "HIGH"
                                ? "bg-rose-500/15 text-rose-300"
                                : chg.severity === "MEDIUM"
                                  ? "bg-amber-500/15 text-amber-300"
                                  : "bg-zinc-800 text-zinc-300"
                            }`}
                          >
                            {chg.severity} • {chg.category}
                          </span>
                        </div>
                        {chg.percentDelta !== undefined && chg.percentDelta !== null && (
                          <span
                            className={`font-mono text-xs font-bold ${
                              chg.percentDelta > 0 ? "text-rose-400" : "text-emerald-400"
                            }`}
                          >
                            {chg.percentDelta > 0 ? "+" : ""}
                            {chg.percentDelta}%
                          </span>
                        )}
                      </div>
                      <h4 className="mt-2 text-sm font-semibold text-white">
                        {chg.title}
                      </h4>
                      <p className="mt-1 text-xs text-zinc-400">{chg.summary}</p>
                      {(chg.before || chg.after) && (
                        <div className="mt-3 space-y-1 rounded-lg bg-zinc-900/90 p-2.5 font-mono text-xs">
                          {chg.before && (
                            <div className="text-rose-300">- {chg.before}</div>
                          )}
                          {chg.after && (
                            <div className="text-emerald-300">+ {chg.after}</div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CURRENT TIERS */}
          {tab === "tiers" && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {active.currentSnapshot.pricingTiers.map((tier) => (
                <div
                  key={tier.name}
                  className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">{tier.name}</span>
                    {tier.badge && (
                      <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-medium text-indigo-300">
                        {tier.badge}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 font-mono text-lg font-bold text-zinc-100">
                    {tier.price}
                  </div>
                  <ul className="mt-3 space-y-1.5 text-xs text-zinc-400">
                    {tier.features.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                  {tier.cta && (
                    <div className="mt-4 border-t border-zinc-800 pt-2 text-[11px] text-zinc-500">
                      Button: <span className="text-zinc-300">{tier.cta}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: SLACK PREVIEW */}
          {tab === "slack" && (
            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-zinc-800 bg-[#1a1d21] p-5 text-sm">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-500 text-xs font-bold text-white">
                    RD
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">RivalDiff</span>
                      <span className="rounded bg-zinc-700 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-200">
                        APP
                      </span>
                      <span className="text-xs text-zinc-400">08:00 AM</span>
                    </div>
                    <div className="text-xs text-zinc-400">#competitive-intel</div>
                  </div>
                </div>

                <div className="mt-4 border-l-4 border-indigo-500 pl-4">
                  <div className="font-semibold text-white">
                    {active.diffReport.status === "ALL_CLEAR"
                      ? `Weekly All-Clear: ${active.currentSnapshot.domain}`
                      : `RivalDiff Alert: ${active.currentSnapshot.domain} (${active.diffReport.changes.length} changes)`}
                  </div>
                  <p className="mt-1 text-xs text-zinc-300">
                    {active.diffReport.executiveSummary}
                  </p>
                  {active.diffReport.changes.map((c) => (
                    <div key={c.id} className="mt-2.5 text-xs text-zinc-300">
                      <span className="font-semibold text-white">
                        [{c.severity}] {c.title}
                      </span>{" "}
                      — {c.summary}
                    </div>
                  ))}
                  <div className="mt-3 text-[11px] text-zinc-500">
                    {active.diffReport.noiseIgnoredNote}
                  </div>
                </div>
              </div>

              <details className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
                <summary className="cursor-pointer text-xs font-medium text-zinc-400 hover:text-zinc-200">
                  Inspect exact Slack Block Kit JSON payload
                </summary>
                <pre className="mt-3 overflow-x-auto font-mono text-[11px] text-zinc-300">
                  {JSON.stringify(slackPreview, null, 2)}
                </pre>
              </details>
            </div>
          )}

          {/* TAB 4: LIVE DIFF SIMULATOR */}
          {tab === "simulator" && (
            <div className="mt-5 space-y-5">
              <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                    Live Engine Sandbox — Edit Competitor’s Next Snapshot
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSimPrice("49");
                      setSimHeadline(
                        "AI-powered enterprise platform built for global scale"
                      );
                      setSimRemoveSso(true);
                      setSimCtaToDemo(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-zinc-300">
                      Change {active.previousSnapshot.pricingTiers[1]?.name ?? "Pro"} Price ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={simPrice}
                      onChange={(e) => setSimPrice(e.target.value)}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-300">
                      Rewrite Hero Headline
                    </label>
                    <input
                      type="text"
                      value={simHeadline}
                      onChange={(e) => setSimHeadline(e.target.value)}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-zinc-300">
                    <input
                      type="checkbox"
                      checked={simRemoveSso}
                      onChange={(e) => setSimRemoveSso(e.target.checked)}
                      className="rounded border-zinc-700 bg-zinc-950"
                    />
                    Remove SSO/SAML &amp; add Priority SLA
                  </label>
                  <label className="flex items-center gap-2 text-xs text-zinc-300">
                    <input
                      type="checkbox"
                      checked={simCtaToDemo}
                      onChange={(e) => setSimCtaToDemo(e.target.checked)}
                      className="rounded border-zinc-700 bg-zinc-950"
                    />
                    Switch CTA button to &quot;Book a demo&quot;
                  </label>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Real-Time Diff Engine Output ({simulatedReport.changes.length} changes detected)
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-sm font-medium text-indigo-200">
                  {simulatedReport.executiveSummary}
                </div>
                {simulatedReport.changes.map((chg) => (
                  <div
                    key={chg.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-rose-300">
                        [{chg.severity}] {chg.category}
                      </span>
                      {chg.percentDelta !== undefined && chg.percentDelta !== null && (
                        <span className="font-mono font-bold text-rose-400">
                          {chg.percentDelta > 0 ? "+" : ""}
                          {chg.percentDelta}%
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {chg.title}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-400">{chg.summary}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
