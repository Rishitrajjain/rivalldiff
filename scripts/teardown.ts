import fs from "fs/promises";
import path from "path";
import { extractSemanticSnapshot } from "../src/lib/engine/extractor";
import { fetchPageHtml } from "../src/lib/engine/fetcher";
import { formatSnapshotTeardown } from "../src/lib/engine/notifier";

async function runTeardown() {
  const urls = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
  if (urls.length === 0) {
    console.log("Usage: npm run teardown -- https://competitor1.com/pricing https://competitor2.com/pricing");
    process.exit(1);
  }

  const sections: string[] = [
    `# Free Competitor Pricing & Positioning Teardown`,
    `_Generated automatically by RivalDiff on ${new Date().toISOString().slice(0, 10)}_`,
    "",
  ];

  for (const rawUrl of urls) {
    console.log(`Scanning ${rawUrl}...`);
    const fetched = await fetchPageHtml(rawUrl);
    if (!fetched.ok || !fetched.html) {
      sections.push(`## ${rawUrl}\n> Could not fetch automatically: ${fetched.error}\n`);
      continue;
    }

    const snapshot = extractSemanticSnapshot(fetched.html, fetched.url);
    sections.push(formatSnapshotTeardown(snapshot));
    sections.push("\n---\n");
  }

  const outputDir = path.join(process.cwd(), "outreach", "reports");
  await fs.mkdir(outputDir, { recursive: true });
  const fileName = `teardown-${new Date().toISOString().slice(0, 10)}-${Date.now()}.md`;
  const outputPath = path.join(outputDir, fileName);
  await fs.writeFile(outputPath, sections.join("\n"), "utf8");

  console.log(`\nTeardown report saved to: ${outputPath}`);
}

runTeardown().catch((err) => {
  console.error(err);
  process.exit(1);
});
