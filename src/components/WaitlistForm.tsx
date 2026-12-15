"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("SaaS Founder");
  const [planInterest, setPlanInterest] = useState<"free" | "starter" | "agency">("starter");
  const [alertChannel, setAlertChannel] = useState<"email" | "slack" | "discord">("slack");
  const [urlsText, setUrlsText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const competitorUrls = urlsText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5);

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          role,
          planInterest,
          alertChannel,
          competitorUrls,
        }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit your request.");
      } else {
        setSuccessMsg(data.message || "You're on the list!");
        setEmail("");
        setUrlsText("");
      }
    } catch {
      setError("Network error submitting form. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      id="early-access"
      className="rounded-2xl border border-indigo-500/30 bg-gradient-to-b from-indigo-950/40 to-zinc-900/90 p-6 sm:p-8"
    >
      <div className="max-w-xl">
        <span className="inline-block rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300 ring-1 ring-indigo-400/30">
          Founding Access • Free Weekly Brief
        </span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Get your first 3 competitors monitored free.
        </h2>
        <p className="mt-2 text-sm text-zinc-300">
          Drop up to 3 competitor pricing URLs below. We’ll send you a clean baseline teardown plus automatic weekly semantic diff alerts. Founding users lock in 50% off paid plans.
        </p>
      </div>

      {successMsg ? (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <div className="font-semibold text-emerald-100">Request Received</div>
            <p className="mt-1">{successMsg}</p>
            <button
              type="button"
              onClick={() => setSuccessMsg(null)}
              className="mt-3 text-xs font-medium text-emerald-300 underline hover:text-emerald-200"
            >
              Submit another competitor set
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Work Email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@yourcompany.com"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Your Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-500"
            >
              <option value="SaaS Founder">B2B SaaS Founder / Indie Maker</option>
              <option value="Marketing Agency">Marketing / CRO Agency</option>
              <option value="Product Marketing">Product Marketing Manager</option>
              <option value="Product Manager">Product Manager</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Preferred Alert Channel
            </label>
            <select
              value={alertChannel}
              onChange={(e) =>
                setAlertChannel(e.target.value as "email" | "slack" | "discord")
              }
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-500"
            >
              <option value="slack">Slack Webhook</option>
              <option value="email">Weekly / Instant Email Digest</option>
              <option value="discord">Discord Webhook</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Target Plan Tier
            </label>
            <select
              value={planInterest}
              onChange={(e) =>
                setPlanInterest(e.target.value as "free" | "starter" | "agency")
              }
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-500"
            >
              <option value="free">Free (2 URLs, weekly brief)</option>
              <option value="starter">Starter ($19/mo — 15 URLs, daily checks)</option>
              <option value="agency">Agency Pro ($39/mo — 50 URLs, client workspaces)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Competitor Pricing URLs to Track (one per line, up to 3 free)
            </label>
            <textarea
              rows={3}
              value={urlsText}
              onChange={(e) => setUrlsText(e.target.value)}
              placeholder={"https://competitor-a.com/pricing\nhttps://competitor-b.com/pricing"}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 font-mono text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <div className="sm:col-span-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-zinc-400">
              No credit card required. Zero spam — unsubscribe in 1 click.
            </span>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:bg-indigo-400 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Start Free Monitoring
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
