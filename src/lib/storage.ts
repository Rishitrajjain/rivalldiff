import fs from "fs/promises";
import path from "path";
import type { PageSnapshot } from "./engine/types";

export interface WaitlistLead {
  id: string;
  email: string;
  role: string;
  planInterest: "free" | "starter" | "agency";
  alertChannel: "email" | "slack" | "discord";
  competitorUrls: string[];
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const WAITLIST_FILE = path.join(DATA_DIR, "waitlist.json");
const SNAPSHOTS_DIR = path.join(DATA_DIR, "snapshots");

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export async function saveWaitlistLead(
  lead: Omit<WaitlistLead, "id" | "createdAt">
): Promise<{ entry: WaitlistLead; backend: "supabase" | "local" | "memory" }> {
  const entry: WaitlistLead = {
    ...lead,
    id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };

  // Option A: Supabase free tier (production Vercel)
  // Supports both new `sb_secret_...` keys (apikey header only) and legacy JWT `service_role` keys
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const secretKey = process.env.SUPABASE_SERVICE_ROLE_KEY.trim();
    const headers: Record<string, string> = {
      apikey: secretKey,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    };
    if (!secretKey.startsWith("sb_secret_")) {
      headers.Authorization = `Bearer ${secretKey}`;
    }

    const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/waitlist_leads`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        id: entry.id,
        email: entry.email,
        role: entry.role,
        plan_interest: entry.planInterest,
        alert_channel: entry.alertChannel,
        competitor_urls: entry.competitorUrls,
        created_at: entry.createdAt,
      }),
    });

    if (res.ok) {
      return { entry, backend: "supabase" };
    }
  }

  // Option B: Local JSON file fallback
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    let existing: WaitlistLead[] = [];
    try {
      const raw = await fs.readFile(WAITLIST_FILE, "utf8");
      existing = JSON.parse(raw) as WaitlistLead[];
    } catch {
      existing = [];
    }
    existing.push(entry);
    await fs.writeFile(WAITLIST_FILE, JSON.stringify(existing, null, 2), "utf8");
    return { entry, backend: "local" };
  } catch {
    // Graceful fallback on read-only serverless filesystem when Supabase isn't configured yet
    return { entry, backend: "memory" };
  }
}

export async function loadPreviousSnapshot(url: string): Promise<PageSnapshot | null> {
  const filePath = path.join(SNAPSHOTS_DIR, `${slugify(url)}.json`);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as PageSnapshot;
  } catch {
    return null;
  }
}

export async function saveSnapshot(snapshot: PageSnapshot): Promise<string> {
  await fs.mkdir(SNAPSHOTS_DIR, { recursive: true });
  const filePath = path.join(SNAPSHOTS_DIR, `${slugify(snapshot.url)}.json`);
  await fs.writeFile(filePath, JSON.stringify(snapshot, null, 2), "utf8");
  return filePath;
}
