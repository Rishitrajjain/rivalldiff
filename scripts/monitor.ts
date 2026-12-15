import fs from "fs/promises";
import path from "path";
import { diffSnapshots } from "../src/lib/engine/diff";
import { extractSemanticSnapshot } from "../src/lib/engine/extractor";
import { fetchPageHtml } from "../src/lib/engine/fetcher";
import { dispatchAlerts } from "../src/lib/engine/notifier";
import type { MonitorTarget } from "../src/lib/engine/types";
import { loadPreviousSnapshot, saveSnapshot } from "../src/lib/storage";

async function runMonitor() {
  const sendAllClear = process.argv.includes("--all-clear");
  const configPath = path.join(process.cwd(), "config", "monitors.json");
  const rawConfig = await fs.readFile(configPath, "utf8");
  const targets = JSON.parse(rawConfig) as MonitorTarget[];

  console.log(`[RivalDiff] Checking ${targets.length} competitor page(s)...`);

  let detectedChangesTotal = 0;

  for (const target of targets) {
    console.log(`\n→ Scanning ${target.name} (${target.url})`);
    const result = await fetchPageHtml(target.url);
    if (!result.ok || !result.html) {
      console.error(`  [ERROR] Failed to fetch ${target.url}: ${result.error}`);
      continue;
    }

    const currentSnapshot = extractSemanticSnapshot(result.html, result.url);
    const previousSnapshot = await loadPreviousSnapshot(result.url);

    if (!previousSnapshot) {
      const savedPath = await saveSnapshot(currentSnapshot);
      console.log(
        `  [BASELINE] First snapshot captured (${currentSnapshot.pricingTiers.length} tiers, ${currentSnapshot.detectedPrices.length} prices) -> ${savedPath}`
      );
      continue;
    }

    const report = diffSnapshots(previousSnapshot, currentSnapshot);
    if (report.status === "CHANGES_DETECTED") {
      detectedChangesTotal += report.changes.length;
      console.log(`  [ALERT] ${report.executiveSummary}`);
      for (const change of report.changes) {
        console.log(`    - [${change.severity}] ${change.title}: ${change.summary}`);
      }
      await saveSnapshot(currentSnapshot);
      const channels = await dispatchAlerts(report);
      console.log(
        `  [DISPATCH] Sent alerts to: ${channels.length > 0 ? channels.join(", ") : "console only (set SLACK_WEBHOOK_URL / RESEND_API_KEY)"}`
      );
    } else {
      console.log(`  [ALL CLEAR] ${report.executiveSummary}`);
      if (sendAllClear) {
        const channels = await dispatchAlerts(report);
        if (channels.length > 0) {
          console.log(`  [DIGEST] Sent All-Clear digest to: ${channels.join(", ")}`);
        }
      }
    }
  }

  console.log(`\n[RivalDiff] Run complete. Total semantic changes detected: ${detectedChangesTotal}`);
}

runMonitor().catch((err) => {
  console.error("[RivalDiff] Fatal error:", err);
  process.exit(1);
});
