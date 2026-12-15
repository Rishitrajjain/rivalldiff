import type {
  ChangeSeverity,
  DiffReport,
  PageSnapshot,
  PricingTier,
  SemanticChange,
} from "./types";

const HIGH_SIGNAL_KEYWORDS =
  /\b(sso|saml|soc\s*2|api|webhook|unlimited|seats?|users?|free|trial|support|sla|ai|custom|export|audit|hipaa|enterprise)\b/i;

const SEVERITY_RANK: Record<ChangeSeverity, number> = {
  HIGH: 0,
  MEDIUM: 1,
  LOW: 2,
};

function normalizeKey(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function formatMoney(tier: PricingTier): string {
  if (tier.amount !== null && tier.currency) {
    return `${tier.currency}${tier.amount}${tier.billingCadence ?? ""}`;
  }
  return tier.price;
}

export function diffSnapshots(
  previous: PageSnapshot,
  current: PageSnapshot
): DiffReport {
  const changes: SemanticChange[] = [];
  let changeCounter = 0;
  const nextId = () => `chg_${++changeCounter}`;

  const noiseIgnoredNote =
    current.noiseFilteredCount > 0
      ? `Filtered ${current.noiseFilteredCount} non-semantic DOM elements (scripts, banners, chat widgets, timestamps).`
      : "Semantic comparison ignored cosmetic HTML/CSS differences.";

  if (previous.contentHash === current.contentHash) {
    return {
      url: current.url,
      domain: current.domain,
      previousCapturedAt: previous.capturedAt,
      currentCapturedAt: current.capturedAt,
      status: "ALL_CLEAR",
      changes: [],
      executiveSummary: `All clear on ${current.domain} — no pricing, packaging, or positioning changes detected.`,
      highImpactCount: 0,
      noiseIgnoredNote,
    };
  }

  // 1. Compare structured pricing tiers
  const prevTiers = new Map<string, PricingTier>();
  for (const tier of previous.pricingTiers) {
    prevTiers.set(normalizeKey(tier.name), tier);
  }

  const currTiers = new Map<string, PricingTier>();
  for (const tier of current.pricingTiers) {
    currTiers.set(normalizeKey(tier.name), tier);
  }

  // Added tiers
  for (const [key, currTier] of currTiers.entries()) {
    if (!prevTiers.has(key)) {
      changes.push({
        id: nextId(),
        category: "TIER_ADDED",
        severity: "HIGH",
        tierName: currTier.name,
        title: `New pricing tier added: ${currTier.name}`,
        summary: `${current.domain} introduced a new "${currTier.name}" tier priced at ${formatMoney(currTier)}.`,
        after: `${currTier.name} (${formatMoney(currTier)})`,
      });
    }
  }

  // Removed tiers
  for (const [key, prevTier] of prevTiers.entries()) {
    if (!currTiers.has(key)) {
      changes.push({
        id: nextId(),
        category: "TIER_REMOVED",
        severity: "HIGH",
        tierName: prevTier.name,
        title: `Pricing tier removed: ${prevTier.name}`,
        summary: `${current.domain} removed the "${prevTier.name}" tier (previously ${formatMoney(prevTier)}).`,
        before: `${prevTier.name} (${formatMoney(prevTier)})`,
      });
    }
  }

  // Modified tiers (Price, Features, CTA)
  for (const [key, currTier] of currTiers.entries()) {
    const prevTier = prevTiers.get(key);
    if (!prevTier) continue;

    // Price shift
    const prevPriceFormatted = formatMoney(prevTier);
    const currPriceFormatted = formatMoney(currTier);
    if (
      prevTier.amount !== currTier.amount ||
      prevTier.billingCadence !== currTier.billingCadence ||
      (prevTier.amount === null && currTier.amount === null && prevTier.price !== currTier.price)
    ) {
      let percentDelta: number | null = null;
      let direction = "changed";
      if (prevTier.amount !== null && currTier.amount !== null && prevTier.amount > 0) {
        percentDelta = Number(
          (((currTier.amount - prevTier.amount) / prevTier.amount) * 100).toFixed(1)
        );
        direction = currTier.amount > prevTier.amount ? "increased" : "decreased";
      } else if (prevTier.amount === 0 && currTier.amount !== null && currTier.amount > 0) {
        direction = "moved from Free to paid";
      } else if (currTier.amount === 0 && prevTier.amount !== null && prevTier.amount > 0) {
        direction = "became Free";
      }

      const deltaText =
        percentDelta !== null
          ? ` (${percentDelta > 0 ? "+" : ""}${percentDelta}%)`
          : "";

      changes.push({
        id: nextId(),
        category: "PRICE_CHANGE",
        severity: "HIGH",
        tierName: currTier.name,
        percentDelta,
        title: `${currTier.name} price ${direction}${deltaText}`,
        summary: `${currTier.name} tier ${direction} from ${prevPriceFormatted} to ${currPriceFormatted}${deltaText}.`,
        before: prevPriceFormatted,
        after: currPriceFormatted,
      });
    }

    // Feature additions / removals inside tier
    const prevFeatMap = new Map(prevTier.features.map((f) => [normalizeKey(f), f]));
    const currFeatMap = new Map(currTier.features.map((f) => [normalizeKey(f), f]));

    const removedFeatures: string[] = [];
    for (const [fKey, fText] of prevFeatMap.entries()) {
      if (!currFeatMap.has(fKey)) removedFeatures.push(fText);
    }

    const addedFeatures: string[] = [];
    for (const [fKey, fText] of currFeatMap.entries()) {
      if (!prevFeatMap.has(fKey)) addedFeatures.push(fText);
    }

    if (removedFeatures.length > 0 || addedFeatures.length > 0) {
      const combined = [...removedFeatures, ...addedFeatures].join(" ");
      const isHighSignal = HIGH_SIGNAL_KEYWORDS.test(combined);
      const parts: string[] = [];
      if (addedFeatures.length > 0) {
        parts.push(`Added: ${addedFeatures.slice(0, 3).join("; ")}`);
      }
      if (removedFeatures.length > 0) {
        parts.push(`Removed: ${removedFeatures.slice(0, 3).join("; ")}`);
      }
      changes.push({
        id: nextId(),
        category: "FEATURE_SHIFT",
        severity: isHighSignal ? "HIGH" : "MEDIUM",
        tierName: currTier.name,
        title: `Packaging update in ${currTier.name} tier`,
        summary: `${currTier.name} features changed — ${parts.join(" | ")}.`,
        before: removedFeatures.join(" • ") || undefined,
        after: addedFeatures.join(" • ") || undefined,
      });
    }

    // Tier CTA change
    if (
      prevTier.cta &&
      currTier.cta &&
      normalizeKey(prevTier.cta) !== normalizeKey(currTier.cta)
    ) {
      const movedToSalesLed =
        /demo|sales|talk|contact/i.test(currTier.cta) &&
        !/demo|sales|talk|contact/i.test(prevTier.cta);
      changes.push({
        id: nextId(),
        category: "CTA_CHANGE",
        severity: movedToSalesLed ? "MEDIUM" : "LOW",
        tierName: currTier.name,
        title: `${currTier.name} CTA updated`,
        summary: `${currTier.name} button changed from "${prevTier.cta}" to "${currTier.cta}"${movedToSalesLed ? " (possible shift toward sales-led GTM)" : ""}.`,
        before: prevTier.cta,
        after: currTier.cta,
      });
    }
  }

  // Fallback price diff when structured tiers weren't parsed
  if (previous.pricingTiers.length === 0 && current.pricingTiers.length === 0) {
    const prevPrices = new Set(previous.detectedPrices);
    const currPrices = new Set(current.detectedPrices);
    const addedPrices = current.detectedPrices.filter((p) => !prevPrices.has(p));
    const removedPrices = previous.detectedPrices.filter((p) => !currPrices.has(p));

    if (addedPrices.length > 0 || removedPrices.length > 0) {
      changes.push({
        id: nextId(),
        category: "PRICE_CHANGE",
        severity: "HIGH",
        title: "Detected page price figures changed",
        summary: `Prices on ${current.domain} shifted (removed: ${removedPrices.join(", ") || "none"}; added: ${addedPrices.join(", ") || "none"}).`,
        before: removedPrices.join(", ") || undefined,
        after: addedPrices.join(", ") || undefined,
      });
    }
  }

  // 2. Compare Hero Positioning & Messaging
  if (
    previous.heroHeadline &&
    current.heroHeadline &&
    normalizeKey(previous.heroHeadline) !== normalizeKey(current.heroHeadline)
  ) {
    changes.push({
      id: nextId(),
      category: "POSITIONING_CHANGE",
      severity: "MEDIUM",
      title: "Hero headline positioning updated",
      summary: `Main headline changed from "${previous.heroHeadline}" to "${current.heroHeadline}".`,
      before: previous.heroHeadline,
      after: current.heroHeadline,
    });
  }

  if (
    previous.heroSubheadline &&
    current.heroSubheadline &&
    normalizeKey(previous.heroSubheadline) !== normalizeKey(current.heroSubheadline)
  ) {
    changes.push({
      id: nextId(),
      category: "POSITIONING_CHANGE",
      severity: "LOW",
      title: "Hero subheadline / positioning copy updated",
      summary: `Supporting positioning copy was rewritten on ${current.domain}.`,
      before: previous.heroSubheadline,
      after: current.heroSubheadline,
    });
  }

  // 3. Compare Top-Level Primary CTAs
  const prevCtas = new Set(previous.primaryCtas.map(normalizeKey));
  const currCtas = new Set(current.primaryCtas.map(normalizeKey));
  const newTopCtas = current.primaryCtas.filter((c) => !prevCtas.has(normalizeKey(c)));
  const droppedTopCtas = previous.primaryCtas.filter((c) => !currCtas.has(normalizeKey(c)));
  const alreadyHasCtaDiff = changes.some((c) => c.category === "CTA_CHANGE");

  if (!alreadyHasCtaDiff && (newTopCtas.length > 0 || droppedTopCtas.length > 0)) {
    changes.push({
      id: nextId(),
      category: "CTA_CHANGE",
      severity: "LOW",
      title: "Primary page CTA changed",
      summary: `Page calls-to-action updated (removed: ${droppedTopCtas.slice(0, 2).join(", ") || "none"}; added: ${newTopCtas.slice(0, 2).join(", ") || "none"}).`,
      before: droppedTopCtas.slice(0, 2).join(" • ") || undefined,
      after: newTopCtas.slice(0, 2).join(" • ") || undefined,
    });
  }

  changes.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);

  const highImpactCount = changes.filter((c) => c.severity === "HIGH").length;

  if (changes.length === 0) {
    return {
      url: current.url,
      domain: current.domain,
      previousCapturedAt: previous.capturedAt,
      currentCapturedAt: current.capturedAt,
      status: "ALL_CLEAR",
      changes: [],
      executiveSummary: `All clear on ${current.domain} — minor non-material text variance ignored.`,
      highImpactCount: 0,
      noiseIgnoredNote,
    };
  }

  const topHeadlines = changes.slice(0, 2).map((c) => c.title).join("; ");
  const executiveSummary =
    highImpactCount > 0
      ? `${highImpactCount} high-impact change${highImpactCount > 1 ? "s" : ""} on ${current.domain}: ${topHeadlines}.`
      : `${changes.length} positioning/messaging update${changes.length > 1 ? "s" : ""} on ${current.domain}: ${topHeadlines}.`;

  return {
    url: current.url,
    domain: current.domain,
    previousCapturedAt: previous.capturedAt,
    currentCapturedAt: current.capturedAt,
    status: "CHANGES_DETECTED",
    changes,
    executiveSummary,
    highImpactCount,
    noiseIgnoredNote,
  };
}
