# RivalDiff — Zero-Noise Competitor Pricing & Positioning Monitor

RivalDiff is a $0-infrastructure-cost B2B Micro-SaaS that tracks competitor pricing tiers, feature packaging shifts, hero headlines, and CTA changes—while stripping noisy DOM elements (cookie banners, chat widgets, scripts, and timestamps).

## What’s Included

- **Semantic Extractor & Diff Engine (`src/lib/engine/`):** Extracts structured pricing tiers, detects exact `%` price changes, catches SSO/API feature gates, strips noisy DOM widgets, and produces clean Slack, Discord, Email, and Markdown alerts.
- **Next.js Web App (`src/app/`):**
  - `/` — High-converting landing page with a working **Live URL / Paste HTML Scanner**, noisy-vs-semantic comparison, pricing tiers, and early-access capture form.
  - `/demo` — Interactive dashboard with 5 pre-loaded B2B SaaS monitors, Slack Block Kit preview, and a real-time **"Simulate Diff" Sandbox**.
  - `/api/scan` — Live semantic pricing & positioning scanner API with SSRF protection.
  - `/api/waitlist` — Validation lead capture (saves to Supabase free tier or local `data/waitlist.json`).
- **Automated Daily Monitor (`scripts/monitor.ts` + `.github/workflows/daily-monitor.yml`):** Runs daily on GitHub Actions for $0/month and dispatches Slack, Discord, or Resend email alerts (plus a Monday "All-Clear" health digest).
- **Outreach Automation CLI (`scripts/teardown.ts` + `outreach/validation-kit.md`):** Generates ready-to-send Markdown competitor teardowns in seconds for cold outreach.

---

## Local Quickstart

```bash
npm install
npm test          # Run semantic extractor & diff unit tests
npm run dev       # Start local web app at http://localhost:3000
```

Generate a competitor teardown for validation outreach:

```bash
npm run teardown -- https://linear.app/pricing https://vercel.com/pricing
```

Run the automated daily monitor locally:

```bash
npm run monitor
```

---

## $0 Production Deployment Guide (15 Minutes)

### 1. Host the Web App Free on Vercel
1. Push this repository to GitHub (private or public).
2. Go to [vercel.com](https://vercel.com), import the repo, and click **Deploy** (free Hobby tier).

### 2. Connect Free Database (Supabase)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql).
3. Copy `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` into your Vercel Project Settings → **Environment Variables** and redeploy.

### 3. Enable $0 Automated Daily Monitoring (GitHub Actions)
1. Add your target competitor URLs in [`config/monitors.json`](./config/monitors.json).
2. In your GitHub repo → **Settings → Secrets and variables → Actions**, add at least one alert channel:
   - `SLACK_WEBHOOK_URL` *(100% free, unlimited)*
   - `DISCORD_WEBHOOK_URL` *(100% free, unlimited)*
   - `RESEND_API_KEY` + `ALERT_TO_EMAIL` *(3,000 emails/mo free at [resend.com](https://resend.com))*
3. The workflow in `.github/workflows/daily-monitor.yml` runs automatically every day at `08:00 UTC` (or trigger it manually from the **Actions** tab).

### 4. Accept Global Payments at $0 Upfront
Once your first 2–3 users say yes during the 7-day validation sprint, create a free Merchant of Record account on **Lemon Squeezy**, **Paddle**, or **Dodo Payments** (no monthly fee—they take a small % only when you get paid and handle global VAT/GST) and link your $19/mo Starter & $39/mo Agency checkout links to the Pricing buttons.
