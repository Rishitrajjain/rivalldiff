import { AlertTriangle, BellOff, CheckCircle2, Sparkles } from "lucide-react";

export function NoiseComparison() {
  return (
    <section id="comparison" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
          Why Teams Churn From Pixel Diff Tools
        </div>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Stop getting woken up by cookie banners and A/B test scripts.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
          Generic page-watchers scream every time a chat widget loads or a CSS padding tweaks.
          RivalDiff extracts structured business meaning and only notifies you when strategy changes.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {/* Old Way */}
        <div className="rounded-2xl border border-rose-500/20 bg-zinc-900/50 p-6">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-rose-300">
              <AlertTriangle className="h-4 w-4" />
              Typical Visual / DOM Monitor
            </span>
            <span className="rounded-full bg-rose-500/10 px-2.5 py-0.5 text-xs font-medium text-rose-300">
              Alert Fatigue
            </span>
          </div>

          <div className="mt-5 space-y-3 font-mono text-xs">
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 text-zinc-400">
              <div className="text-rose-400">[ALERT] 14.2% visual pixel change detected</div>
              <div className="mt-1.5 text-zinc-500">
                - &lt;div id=&quot;onetrust-banner&quot;&gt;Cookie Notice v3.1&lt;/div&gt;
                <br />+ &lt;div id=&quot;onetrust-banner&quot;&gt;Cookie Notice v3.2&lt;/div&gt;
              </div>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 text-zinc-400">
              <div className="text-rose-400">[ALERT] Text changed on /pricing</div>
              <div className="mt-1.5 text-zinc-500">
                - Intercom: &quot;Sarah replies in 2 minutes&quot;
                <br />+ Intercom: &quot;Mike replies in 4 minutes&quot;
              </div>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 text-zinc-400">
              <div className="text-amber-400">[SILENT FAILURE] Selector .plan-card-v2 not found</div>
              <div className="mt-1.5 text-zinc-500">
                Competitor redesigned their page 3 weeks ago. Zero alerts sent.
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 text-xs text-zinc-500">
            <BellOff className="h-4 w-4 text-rose-400" />
            Result: Your team mutes the Slack channel within two weeks.
          </div>
        </div>

        {/* RivalDiff Way */}
        <div className="rounded-2xl border border-emerald-500/30 bg-zinc-900/70 p-6 shadow-lg shadow-emerald-950/20">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-300">
              <Sparkles className="h-4 w-4" />
              RivalDiff Semantic Alert
            </span>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
              Zero Noise
            </span>
          </div>

          <div className="mt-5 space-y-3">
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-rose-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-300">
                  HIGH • PRICE_CHANGE
                </span>
                <span className="font-mono text-xs font-semibold text-rose-300">
                  +34.5%
                </span>
              </div>
              <div className="mt-2 text-sm font-semibold text-zinc-100">
                Pro tier increased from $29/mo → $39/mo
              </div>
              <div className="mt-2 flex flex-wrap gap-2 font-mono text-xs">
                <span className="rounded bg-rose-500/10 px-2 py-0.5 text-rose-300">
                  - $29/month
                </span>
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                  + $39/month
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">
              <span className="rounded bg-rose-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-300">
                HIGH • FEATURE_SHIFT
              </span>
              <div className="mt-2 text-sm font-semibold text-zinc-100">
                SSO &amp; SAML moved out of Pro into Enterprise
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Opportunity: Highlight included SSO on your mid-tier plan in outbound campaigns.
              </p>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 text-xs text-emerald-300">
              <div className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                24 noisy DOM elements ignored • Weekly All-Clear guarantees zero silent breakage.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
