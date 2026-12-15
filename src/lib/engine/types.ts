export interface PricingTier {
  name: string;
  price: string;
  amount: number | null;
  currency: string | null;
  billingCadence: string | null;
  badge: string | null;
  cta: string | null;
  features: string[];
}

export interface PageSnapshot {
  id: string;
  url: string;
  domain: string;
  capturedAt: string;
  title: string;
  metaDescription: string;
  heroHeadline: string;
  heroSubheadline: string;
  primaryCtas: string[];
  valueProps: string[];
  pricingTiers: PricingTier[];
  detectedPrices: string[];
  contentHash: string;
  noiseFilteredCount: number;
}

export type ChangeCategory =
  | "PRICE_CHANGE"
  | "TIER_ADDED"
  | "TIER_REMOVED"
  | "FEATURE_SHIFT"
  | "POSITIONING_CHANGE"
  | "CTA_CHANGE";

export type ChangeSeverity = "HIGH" | "MEDIUM" | "LOW";

export interface SemanticChange {
  id: string;
  category: ChangeCategory;
  severity: ChangeSeverity;
  title: string;
  summary: string;
  before?: string;
  after?: string;
  tierName?: string;
  percentDelta?: number | null;
}

export interface DiffReport {
  url: string;
  domain: string;
  previousCapturedAt: string;
  currentCapturedAt: string;
  status: "CHANGES_DETECTED" | "ALL_CLEAR";
  changes: SemanticChange[];
  executiveSummary: string;
  highImpactCount: number;
  noiseIgnoredNote: string;
}

export interface MonitorTarget {
  id: string;
  name: string;
  url: string;
  category?: string;
}
