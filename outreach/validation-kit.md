# RivalDiff — 7-Day Zero-Budget Validation & Outreach Kit

This kit is designed to get your **first 15–30 real users and 2–5 paying commitments** at **$0 ad spend**.

---

## Step 1: Generate a Free Competitor Teardown in 10 Seconds

Before DMing any founder or agency, run our automated teardown script on 2–3 of their competitors:

```bash
npm run teardown -- https://competitor1.com/pricing https://competitor2.com/pricing
```

This creates a clean Markdown table inside `outreach/reports/` showing their competitors' extracted pricing tiers, hero positioning, and CTAs.

---

## Step 2: Ready-to-Send Outreach Scripts (Value First, Zero Spam)

### Script A — Cold DM to Indie / B2B SaaS Founders (X, LinkedIn, Email)
> **Subject (if email):** Quick pricing snapshot of [Competitor A] & [Competitor B]
>
> Hey [Name] — saw you're building [Their Product] in the [Category] space.
>
> I'm building a lightweight tool that tracks competitor pricing & positioning pages without the noisy cookie-banner alerts you get from Visualping.
>
> I ran it on [Competitor A] and [Competitor B] just now — here's a quick structured breakdown of their current tiers & CTAs:
> [Paste 3–5 bullet summary or link]
>
> Happy to send you a free weekly Slack/email diff whenever either of them changes pricing, removes a free tier, or rewrites positioning. Want me to add them to a free weekly brief for you?

### Script B — Cold DM to B2B Marketing / CRO Agencies (Fastest $39/mo Buyers)
> Hey [Name] — quick question for your agency workflow:
>
> Do you track when your clients' top competitors change pricing, launch new tiers, or shift homepage positioning?
>
> Most agencies I talked to either check manually or mute Visualping because of false alarms. I built a small semantic monitor (**RivalDiff**) that strips cookie/chat noise and sends a crisp weekly client-ready Markdown/Slack diff (plus a "Weekly All-Clear" when nothing changed).
>
> If you send me 3 URLs for one of your clients, I'll send you a free baseline teardown + 2 weeks of monitoring on the house. If it saves you time, founding agency access is $19/mo (50% off $39). Interested?

### Script C — Community "Show & Tell" Post (`r/SaaS`, `r/b2bmarketing`, Indie Hackers)
> **Title:** I got tired of Visualping alerting me over cookie banners, so I built a free semantic competitor pricing scanner
>
> Whenever I used standard page-change monitors to watch competitor pricing pages, I'd get spammed every time an Intercom chat widget or cookie script updated — or worse, the CSS selector would break silently.
>
> So I built a small free tool (**RivalDiff**) that strips DOM noise and extracts only structured business signals:
> - Pricing tiers, dollar figures, and % deltas
> - Feature shifts (like SSO or API limits moving to Enterprise)
> - Hero headline & CTA changes (e.g., "Start free trial" → "Book a demo")
>
> You can test the instant scanner for free (no login needed) and copy a clean Markdown teardown: [YOUR_VERCEL_URL]
>
> Would love brutally honest feedback: what competitor signals do you actually care about most — pricing pages, changelogs, or Reddit complaints?

---

## Step 3: 7-Day Validation Scorecard

Track every conversation in a simple sheet or notes file:

| Metric | Target (7 Days) | Actual |
| :--- | :--- | :--- |
| Personalized "Free Teardown" DMs sent | 20 | 0 |
| Community posts published (`r/SaaS`, `r/b2bmarketing`, X) | 3 | 0 |
| Free scanner uses / waitlist signups with real URLs | 15+ | 0 |
| Founders/Agencies saying "yes, I'd pay $19–$39/mo" | 3+ | 0 |
| Founding Pre-Orders (via Lemon Squeezy / Dodo Payments) | 1–2 | 0 |

### Decision Rule on Day 7
- **Hit target (15+ URLs submitted OR 2+ willing to pay):** Wire up automated multi-user billing (Lemon Squeezy / Paddle / Dodo Payments) + user login via Supabase Auth and scale outreach to 100 agencies.
- **Feedback asks for a different signal** (e.g., "I care more about competitor Reddit complaints or Meta Ad Library"): Keep the same landing page & stack, swap the extractor module to the requested signal, and re-test in 48 hours.
