import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { diffSnapshots } from "../src/lib/engine/diff";
import { extractSemanticSnapshot } from "../src/lib/engine/extractor";
import { normalizeTargetUrl } from "../src/lib/engine/fetcher";

const BASELINE_HTML = `
<!doctype html>
<html>
  <head>
    <title>AcmeCloud Pricing</title>
    <meta name="description" content="Simple cloud automation for B2B teams." />
    <style>.card { padding: 12px; }</style>
  </head>
  <body>
    <div id="onetrust-consent-sdk" class="cookie-banner">Accept cookies? Timestamp 2026-12-01</div>
    <div class="intercom-chat-widget">Chat with Sarah online now!</div>
    <main>
      <h1>Automate B2B workflows in minutes</h1>
      <p>Built for fast-moving engineering and marketing teams without enterprise bloat.</p>
      <a class="cta-btn" href="/signup">Start free trial</a>
      <section class="pricing-grid">
        <div class="pricing-card">
          <h3>Starter</h3>
          <div class="price">$19/mo</div>
          <a class="btn" href="/signup">Start free trial</a>
          <ul>
            <li>Up to 5 team members</li>
            <li>Daily syncs</li>
            <li>Email alerts</li>
          </ul>
        </div>
        <div class="pricing-card">
          <span class="badge">Most Popular</span>
          <h3>Pro</h3>
          <div class="price">$29/mo</div>
          <a class="btn" href="/signup?plan=pro">Start free trial</a>
          <ul>
            <li>Unlimited team members</li>
            <li>Slack &amp; webhook alerts</li>
            <li>SSO &amp; SAML authentication</li>
          </ul>
        </div>
      </section>
    </main>
    <script>console.log("analytics-v1");</script>
  </body>
</html>
`;

const NOISY_ONLY_HTML = BASELINE_HTML
  .replace("Timestamp 2026-12-01", "Timestamp 2026-12-13 22:00:00")
  .replace("Chat with Sarah online now!", "Chat with Mike — 2 min reply time")
  .replace("analytics-v1", "analytics-v99-ab-test")
  .replace("padding: 12px;", "padding: 20px; background: #fff;");

const CHANGED_PRICING_HTML = BASELINE_HTML
  .replace("$29/mo", "$39/mo")
  .replace("<li>SSO &amp; SAML authentication</li>", "<li>Priority email support</li>")
  .replace("Automate B2B workflows in minutes", "AI-native workflow intelligence for enterprise teams")
  .replace(">Start free trial</a>", ">Book a demo</a>");

describe("RivalDiff Semantic Engine", () => {
  it("extracts structured tiers, prices, features, and strips noisy widgets", () => {
    const snap = extractSemanticSnapshot(BASELINE_HTML, "https://acmecloud.io/pricing");
    assert.equal(snap.domain, "acmecloud.io");
    assert.equal(snap.heroHeadline, "Automate B2B workflows in minutes");
    assert.equal(snap.pricingTiers.length, 2);
    assert.equal(snap.pricingTiers[0].name, "Starter");
    assert.equal(snap.pricingTiers[0].amount, 19);
    assert.equal(snap.pricingTiers[1].name, "Pro");
    assert.equal(snap.pricingTiers[1].amount, 29);
    assert.equal(snap.pricingTiers[1].badge, "Most Popular");
    assert.ok(snap.noiseFilteredCount >= 4, "Should strip script, style, cookie banner, and intercom widget");
  });

  it("ignores cookie banners, chat widgets, scripts, and CSS changes (ZERO false positives)", () => {
    const prev = extractSemanticSnapshot(BASELINE_HTML, "https://acmecloud.io/pricing", "2026-12-01T08:00:00Z");
    const curr = extractSemanticSnapshot(NOISY_ONLY_HTML, "https://acmecloud.io/pricing", "2026-12-13T08:00:00Z");

    assert.equal(prev.contentHash, curr.contentHash);
    const report = diffSnapshots(prev, curr);
    assert.equal(report.status, "ALL_CLEAR");
    assert.equal(report.changes.length, 0);
  });

  it("detects price hikes, SSO packaging removals, and headline/CTA shifts", () => {
    const prev = extractSemanticSnapshot(BASELINE_HTML, "https://acmecloud.io/pricing", "2026-12-01T08:00:00Z");
    const curr = extractSemanticSnapshot(CHANGED_PRICING_HTML, "https://acmecloud.io/pricing", "2026-12-13T08:00:00Z");

    const report = diffSnapshots(prev, curr);
    assert.equal(report.status, "CHANGES_DETECTED");
    assert.ok(report.highImpactCount >= 2);

    const priceChange = report.changes.find((c) => c.category === "PRICE_CHANGE");
    assert.ok(priceChange, "Should detect Pro price hike");
    assert.equal(priceChange.percentDelta, 34.5);
    assert.equal(priceChange.before, "$29/month");
    assert.equal(priceChange.after, "$39/month");

    const featureShift = report.changes.find((c) => c.category === "FEATURE_SHIFT");
    assert.ok(featureShift, "Should detect SSO removal");
    assert.equal(featureShift.severity, "HIGH");

    const positioning = report.changes.find((c) => c.category === "POSITIONING_CHANGE");
    assert.ok(positioning, "Should detect hero headline shift");
  });

  it("blocks private/localhost URLs to prevent SSRF", () => {
    assert.throws(() => normalizeTargetUrl("http://127.0.0.1:3000/admin"));
    assert.throws(() => normalizeTargetUrl("http://localhost:8080"));
    assert.throws(() => normalizeTargetUrl("http://192.168.1.5/pricing"));
    assert.equal(normalizeTargetUrl("linear.app/pricing"), "https://linear.app/pricing");
  });
});
