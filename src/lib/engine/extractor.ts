import crypto from "crypto";
import * as cheerio from "cheerio";
import type { AnyNode } from "domhandler";
import type { PageSnapshot, PricingTier } from "./types";

const NOISE_SELECTORS = [
  "script",
  "style",
  "noscript",
  "svg",
  "iframe",
  "template",
  "canvas",
  "[aria-hidden='true']",
  "[id*='cookie' i]",
  "[class*='cookie' i]",
  "[id*='consent' i]",
  "[class*='consent' i]",
  "[id*='onetrust' i]",
  "[class*='onetrust' i]",
  "[id*='gdpr' i]",
  "[class*='gdpr' i]",
  "[id*='intercom' i]",
  "[class*='intercom' i]",
  "[id*='drift' i]",
  "[class*='drift' i]",
  "[id*='crisp' i]",
  "[class*='crisp' i]",
  "[class*='chat-widget' i]",
  "[id*='chat-widget' i]",
  "[class*='sr-only' i]",
  "[class*='visually-hidden' i]",
  "time[data-live]",
  "[class*='timestamp' i]",
];

const PRICE_REGEX =
  /(?:USD|EUR|GBP|INR)?\s*([$€£₹])\s*(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)\s*(?:\/\s*(?:mo(?:nth)?|yr|year|user|seat|member|workspace)(?:\s*\/\s*(?:mo(?:nth)?|yr|year))?|\s*per\s+(?:month|year|user|seat|member))?/gi;

const FREE_OR_CUSTOM_REGEX =
  /\b(free(?:\s+forever)?|custom(?:\s+pricing)?|contact\s+(?:sales|us)|talk\s+to\s+sales|let'?s\s+talk)\b/i;

const BADGE_REGEX =
  /\b(most\s+popular|popular|recommended|best\s+value|save\s+\d+%|new)\b/i;

const CTA_VERBS =
  /\b(start|get\s+started|try|sign\s*up|book|schedule|contact|talk|upgrade|choose|select|buy|deploy|create|launch|request|demo|free)\b/i;

const TIER_NAME_HINTS =
  /\b(free|hobby|starter|basic|personal|plus|pro|professional|growth|team|teams|business|scale|enterprise|organization|org|agency|standard|premium|essentials|core|ultimate)\b/i;

function cleanText(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

function normalizePriceMatch(rawText: string): {
  price: string;
  amount: number | null;
  currency: string | null;
  billingCadence: string | null;
} | null {
  const text = cleanText(rawText);
  PRICE_REGEX.lastIndex = 0;
  const numericMatch = PRICE_REGEX.exec(text);
  if (numericMatch) {
    const full = cleanText(numericMatch[0]);
    const currency = numericMatch[1] || null;
    const rawNumber = numericMatch[2]?.replace(/,/g, "") ?? "";
    const amount = rawNumber ? Number.parseFloat(rawNumber) : null;

    let billingCadence: string | null = null;
    if (/\/\s*(?:yr|year)|per\s+year|annually|billed\s+yearly/i.test(text)) {
      billingCadence = "/year";
    } else if (/\/\s*(?:user|seat|member)\s*\/\s*(?:mo|month)/i.test(text)) {
      billingCadence = "/user/mo";
    } else if (/\/\s*(?:mo|month)|per\s+month|monthly/i.test(text)) {
      billingCadence = "/month";
    } else if (/\/\s*(?:user|seat|member)|per\s+(?:user|seat|member)/i.test(text)) {
      billingCadence = "/user";
    }

    return {
      price: billingCadence && !full.includes("/") ? `${full}${billingCadence}` : full,
      amount: Number.isFinite(amount) ? amount : null,
      currency,
      billingCadence,
    };
  }

  const specialMatch = text.match(FREE_OR_CUSTOM_REGEX);
  if (specialMatch) {
    const label = cleanText(specialMatch[0]);
    const isFree = /^free/i.test(label);
    return {
      price: isFree ? "$0 / Free" : "Custom",
      amount: isFree ? 0 : null,
      currency: isFree ? "$" : null,
      billingCadence: null,
    };
  }

  return null;
}

function extractDomain(url: string): string {
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function extractSemanticSnapshot(
  html: string,
  url: string,
  capturedAt = new Date().toISOString()
): PageSnapshot {
  const $ = cheerio.load(html);

  // Strip noisy DOM nodes before extracting semantic business signals
  let noiseFilteredCount = 0;
  for (const selector of NOISE_SELECTORS) {
    const nodes = $(selector);
    noiseFilteredCount += nodes.length;
    nodes.remove();
  }

  const title = cleanText($("title").first().text());
  const metaDescription = cleanText(
    $("meta[name='description']").attr("content") ||
      $("meta[property='og:description']").attr("content") ||
      ""
  );

  // Hero Headline: first substantive H1
  let heroHeadline = "";
  let heroEl: cheerio.Cheerio<AnyNode> | null = null;
  $("h1").each((_, el) => {
    const text = cleanText($(el).text());
    if (!heroHeadline && text.length >= 4 && text.length <= 220) {
      heroHeadline = text;
      heroEl = $(el);
    }
  });

  // Hero Subheadline: closest paragraph or H2 after H1
  let heroSubheadline = "";
  if (heroEl) {
    const nextSiblingP = (heroEl as cheerio.Cheerio<AnyNode>)
      .nextAll("p, h2")
      .filter((_, el) => {
        const t = cleanText($(el).text());
        return t.length >= 18 && t.length <= 280;
      })
      .first();
    if (nextSiblingP.length > 0) {
      heroSubheadline = cleanText(nextSiblingP.text());
    } else {
      const parentP = (heroEl as cheerio.Cheerio<AnyNode>)
        .parent()
        .find("p")
        .filter((_, el) => {
          const t = cleanText($(el).text());
          return t.length >= 18 && t.length <= 280;
        })
        .first();
      if (parentP.length > 0) {
        heroSubheadline = cleanText(parentP.text());
      }
    }
  }
  if (!heroSubheadline) {
    heroSubheadline = metaDescription;
  }

  // Primary CTAs (buttons and prominent links with action verbs)
  const ctaSet = new Set<string>();
  $("button, a[role='button'], a[class*='btn' i], a[class*='button' i], a[class*='cta' i], main a, header a").each(
    (_, el) => {
      if (ctaSet.size >= 8) return;
      const text = cleanText($(el).text());
      if (
        text.length >= 3 &&
        text.length <= 36 &&
        !text.includes("?") &&
        CTA_VERBS.test(text) &&
        !/cookie|privacy|terms|log\s*in|sign\s*in|paid vs free/i.test(text)
      ) {
        ctaSet.add(text);
      }
    }
  );
  const primaryCtas = Array.from(ctaSet);

  // Extract Structured Pricing Tiers
  const pricingTiers = extractPricingTiers($);
  const tierNameSet = new Set(pricingTiers.map((t) => t.name.toLowerCase()));

  // Value Props: clean H2/H3 headings that aren't just tier names
  const valuePropSet = new Set<string>();
  $("main h2, main h3, section h2, h2").each((_, el) => {
    if (valuePropSet.size >= 8) return;
    const text = cleanText($(el).text());
    if (
      text.length >= 10 &&
      text.length <= 120 &&
      !tierNameSet.has(text.toLowerCase()) &&
      !/faq|frequently asked|compare plans|footer/i.test(text)
    ) {
      valuePropSet.add(text);
    }
  });
  const valueProps = Array.from(valuePropSet);

  // Fallback global price extraction across visible text
  const bodyText = cleanText($("main").text() || $("body").text());
  const detectedPriceSet = new Set<string>();
  PRICE_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PRICE_REGEX.exec(bodyText)) !== null) {
    const cleaned = cleanText(match[0]);
    if (cleaned.length <= 30) {
      detectedPriceSet.add(cleaned);
    }
    if (detectedPriceSet.size >= 20) break;
  }
  const detectedPrices = Array.from(detectedPriceSet);

  const domain = extractDomain(url);

  // Semantic content hash ignores timestamps, DOM classes, and stripped noise
  const semanticPayload = {
    title,
    metaDescription,
    heroHeadline,
    heroSubheadline,
    primaryCtas,
    valueProps,
    pricingTiers,
    detectedPrices,
  };

  const contentHash = crypto
    .createHash("sha256")
    .update(JSON.stringify(semanticPayload))
    .digest("hex")
    .slice(0, 16);

  return {
    id: `${domain}-${contentHash}`,
    url,
    domain,
    capturedAt,
    ...semanticPayload,
    contentHash,
    noiseFilteredCount,
  };
}

function extractPricingTiers($: cheerio.CheerioAPI): PricingTier[] {
  const candidates: Array<{ el: AnyNode; depth: number; tier: PricingTier }> = [];

  const cardSelectors = [
    "[data-plan]",
    "[data-tier]",
    "[data-pricing-tier]",
    "article",
    "section > div > div",
    "[class*='pricing' i] > div",
    "[class*='plan' i]",
    "[class*='tier' i]",
    "[class*='card' i]",
    "div",
  ];

  const visited = new Set<AnyNode>();

  $(cardSelectors.join(", ")).each((_, el) => {
    if (visited.has(el)) return;
    visited.add(el);

    const node = $(el);
    const fullText = cleanText(node.text());
    // Skip tiny nodes or huge full-page wrappers
    if (fullText.length < 25 || fullText.length > 2200) return;

    // Must contain a single primary tier heading (h2, h3, h4, or data-tier-name)
    const headings = node.find("h2, h3, h4, [data-tier-name]").filter((__, h) => {
      const t = cleanText($(h).text());
      return t.length >= 2 && t.length <= 42;
    });

    if (headings.length === 0 || headings.length > 3) return;

    // Avoid wrapper grids that contain multiple nested tier cards
    const nestedHeadingsCount = node.find("h2, h3").length;
    if (nestedHeadingsCount > 2) return;

    let rawName = cleanText(headings.first().text())
      .replace(/(?:most\s+popular|recommended|popular|best\s+value)$/i, "")
      .trim();

    // Ignore FAQ questions, long marketing headings, and footer navigation blocks
    if (
      !rawName ||
      rawName.includes("?") ||
      rawName.endsWith(".") ||
      rawName.split(/\s+/).length > 4 ||
      /^(?:why|how|what|explore|resources|company|product|legal|pricing|plans|compare|frequently|questions|trusted by|features|ready to|get started)\b/i.test(
        rawName
      )
    ) {
      return;
    }

    // Look for a numeric price or explicit Free/Custom price label (excluding button CTAs like "Start free trial")
    const priceElementText = cleanText(
      node
        .find("[class*='price' i], [data-price], strong, span, p, div")
        .filter((__, p) => {
          if ($(p).closest("a, button").length > 0) return false;
          const t = cleanText($(p).text());
          if (t.length > 48) return false;
          PRICE_REGEX.lastIndex = 0;
          if (PRICE_REGEX.test(t)) return true;
          return /^(?:\$0|free(?:\s+forever)?|custom(?:\s+pricing)?|contact\s+(?:sales|us)|talk\s+to\s+sales)$/i.test(
            t
          );
        })
        .first()
        .text()
    );

    let priceInfo = priceElementText ? normalizePriceMatch(priceElementText) : null;
    if (!priceInfo) {
      // Fallback: allow numeric price anywhere in card, or explicit Custom/Free only if tier name itself signals it
      PRICE_REGEX.lastIndex = 0;
      if (PRICE_REGEX.test(fullText) || /\b(free|enterprise|custom|individual|hobby)\b/i.test(rawName)) {
        priceInfo = normalizePriceMatch(fullText);
      }
    }
    if (!priceInfo) return;

    // Extract feature bullets
    const featureSet = new Set<string>();
    node.find("li").each((__, li) => {
      const feat = cleanText($(li).text());
      if (feat.length >= 3 && feat.length <= 140) {
        featureSet.add(feat);
      }
    });
    const features = Array.from(featureSet).slice(0, 15);

    // Require either tier-name signal or features list so we don't grab random marketing callouts
    if (features.length === 0 && !TIER_NAME_HINTS.test(rawName)) {
      return;
    }

    // Badge detection
    let badge: string | null = null;
    node.find("span, div, p").each((__, b) => {
      if (badge) return;
      const t = cleanText($(b).text());
      if (t.length >= 3 && t.length <= 28 && BADGE_REGEX.test(t)) {
        badge = t;
      }
    });

    // CTA inside card
    let cta: string | null = null;
    node.find("button, a").each((__, btn) => {
      if (cta) return;
      const t = cleanText($(btn).text());
      if (t.length >= 3 && t.length <= 40 && CTA_VERBS.test(t)) {
        cta = t;
      }
    });

    const depth = node.parents().length;
    candidates.push({
      el,
      depth,
      tier: {
        name: rawName,
        price: priceInfo.price,
        amount: priceInfo.amount,
        currency: priceInfo.currency,
        billingCadence: priceInfo.billingCadence,
        badge,
        cta,
        features,
      },
    });
  });

  // Prefer deepest (most specific) container per tier name, preserving DOM order
  const bestByName = new Map<string, { depth: number; order: number; tier: PricingTier }>();
  candidates.forEach((c, idx) => {
    const key = c.tier.name.toLowerCase();
    const existing = bestByName.get(key);
    if (
      !existing ||
      c.tier.features.length > existing.tier.features.length ||
      (c.tier.features.length === existing.tier.features.length && c.depth > existing.depth)
    ) {
      bestByName.set(key, { depth: c.depth, order: existing ? existing.order : idx, tier: c.tier });
    }
  });

  return Array.from(bestByName.values())
    .sort((a, b) => a.order - b.order)
    .map((entry) => entry.tier)
    .slice(0, 8);
}
