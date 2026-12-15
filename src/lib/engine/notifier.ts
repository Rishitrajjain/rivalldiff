import type { DiffReport, PageSnapshot } from "./types";

export function formatSlackPayload(report: DiffReport) {
  const emoji = report.status === "ALL_CLEAR" ? ":white_check_mark:" : ":rotating_light:";
  const headerText =
    report.status === "ALL_CLEAR"
      ? `${emoji} RivalDiff Weekly All-Clear: ${report.domain}`
      : `${emoji} RivalDiff Alert: ${report.domain} (${report.changes.length} change${report.changes.length === 1 ? "" : "s"})`;

  const blocks: Array<Record<string, unknown>> = [
    {
      type: "header",
      text: {
        type: "plain_text",
        text: headerText.slice(0, 150),
      },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Executive Summary:* ${report.executiveSummary}\n*Tracked URL:* ${report.url}`,
      },
    },
  ];

  if (report.changes.length > 0) {
    const lines = report.changes.slice(0, 6).map((c) => {
      const badge = c.severity === "HIGH" ? "[HIGH]" : c.severity === "MEDIUM" ? "[MED]" : "[LOW]";
      const diffLine =
        c.before && c.after ? `\n> _Before:_ ${c.before}\n> _After:_ ${c.after}` : "";
      return `• *${badge} ${c.title}* — ${c.summary}${diffLine}`;
    });

    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text: lines.join("\n\n").slice(0, 2900),
      },
    });
  }

  blocks.push({
    type: "context",
    elements: [
      {
        type: "mrkdwn",
        text: `${report.noiseIgnoredNote} • Checked at ${report.currentCapturedAt}`,
      },
    ],
  });

  return { text: report.executiveSummary, blocks };
}

export function formatDiscordPayload(report: DiffReport) {
  const color =
    report.status === "ALL_CLEAR"
      ? 0x10b981
      : report.highImpactCount > 0
        ? 0xef4444
        : 0xf59e0b;

  return {
    embeds: [
      {
        title:
          report.status === "ALL_CLEAR"
            ? `All Clear: ${report.domain}`
            : `Competitor Shift Detected: ${report.domain}`,
        url: report.url,
        description: report.executiveSummary,
        color,
        fields: report.changes.slice(0, 6).map((c) => ({
          name: `[${c.severity}] ${c.title}`,
          value:
            c.before && c.after
              ? `${c.summary}\n**Before:** ${c.before}\n**After:** ${c.after}`.slice(0, 1024)
              : c.summary.slice(0, 1024),
          inline: false,
        })),
        footer: {
          text: `RivalDiff • ${report.noiseIgnoredNote}`,
        },
        timestamp: report.currentCapturedAt,
      },
    ],
  };
}

export function formatEmailHtml(report: DiffReport): string {
  const badgeColor =
    report.status === "ALL_CLEAR"
      ? "#10b981"
      : report.highImpactCount > 0
        ? "#ef4444"
        : "#f59e0b";

  const changeRows = report.changes
    .map(
      (c) => `
      <div style="border:1px solid #e2e8f0;border-radius:8px;padding:12px 14px;margin-bottom:10px;background:#ffffff;">
        <div style="font-size:12px;font-weight:700;color:${c.severity === "HIGH" ? "#dc2626" : c.severity === "MEDIUM" ? "#d97706" : "#475569"};margin-bottom:4px;">
          ${c.severity} • ${c.category.replace("_", " ")}
        </div>
        <div style="font-size:15px;font-weight:600;color:#0f172a;margin-bottom:4px;">${c.title}</div>
        <div style="font-size:13px;color:#334155;">${c.summary}</div>
        ${
          c.before || c.after
            ? `<div style="margin-top:8px;font-size:12px;font-family:monospace;background:#f8fafc;padding:8px;border-radius:6px;">
                ${c.before ? `<div style="color:#b91c1c;">- ${c.before}</div>` : ""}
                ${c.after ? `<div style="color:#15803d;">+ ${c.after}</div>` : ""}
              </div>`
            : ""
        }
      </div>`
    )
    .join("");

  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f8fafc;color:#0f172a;">
      <div style="display:inline-block;padding:4px 10px;border-radius:999px;background:${badgeColor};color:#ffffff;font-size:12px;font-weight:600;margin-bottom:12px;">
        ${report.status === "ALL_CLEAR" ? "WEEKLY ALL-CLEAR" : `${report.changes.length} SEMANTIC CHANGES`}
      </div>
      <h2 style="margin:0 0 8px 0;font-size:20px;">RivalDiff Report: ${report.domain}</h2>
      <p style="margin:0 0 18px 0;color:#334155;font-size:14px;">${report.executiveSummary}</p>
      ${changeRows || `<p style="font-size:14px;color:#0f766e;">No pricing, packaging, or headline changes detected. Monitor health is verified.</p>`}
      <p style="margin-top:20px;font-size:12px;color:#64748b;">
        Tracked URL: <a href="${report.url}">${report.url}</a><br/>
        ${report.noiseIgnoredNote}
      </p>
    </div>
  `;
}

export function formatSnapshotTeardown(snapshot: PageSnapshot): string {
  const lines: string[] = [
    `# Competitor Pricing & Positioning Snapshot: ${snapshot.domain}`,
    `- **URL:** ${snapshot.url}`,
    `- **Captured:** ${snapshot.capturedAt}`,
    `- **Noise Filtered:** ${snapshot.noiseFilteredCount} non-semantic DOM elements stripped`,
    "",
    "## Positioning & Messaging",
    `- **Hero Headline:** ${snapshot.heroHeadline || "_(not detected)_"}`,
    `- **Subheadline:** ${snapshot.heroSubheadline || "_(not detected)_"}`,
    `- **Primary CTAs:** ${snapshot.primaryCtas.length > 0 ? snapshot.primaryCtas.join(" | ") : "_(none detected)_"}`,
    "",
    "## Extracted Pricing Tiers",
  ];

  if (snapshot.pricingTiers.length === 0) {
    lines.push(
      snapshot.detectedPrices.length > 0
        ? `No standard tier cards detected. Raw prices found on page: ${snapshot.detectedPrices.join(", ")}`
        : "_No explicit pricing figures detected on this URL (try passing the `/pricing` URL)._"
    );
  } else {
    lines.push("| Tier | Price | Badge | CTA | Top Features |");
    lines.push("| :--- | :--- | :--- | :--- | :--- |");
    for (const tier of snapshot.pricingTiers) {
      const feats = tier.features.slice(0, 3).join("; ") || "—";
      lines.push(
        `| **${tier.name}** | ${tier.price} | ${tier.badge ?? "—"} | ${tier.cta ?? "—"} | ${feats} |`
      );
    }
  }

  return lines.join("\n");
}

export async function dispatchAlerts(report: DiffReport): Promise<string[]> {
  const sent: string[] = [];

  if (process.env.SLACK_WEBHOOK_URL) {
    const res = await fetch(process.env.SLACK_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formatSlackPayload(report)),
    });
    if (res.ok) sent.push("slack");
  }

  if (process.env.DISCORD_WEBHOOK_URL) {
    const res = await fetch(process.env.DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formatDiscordPayload(report)),
    });
    if (res.ok) sent.push("discord");
  }

  if (process.env.RESEND_API_KEY && process.env.ALERT_TO_EMAIL) {
    const from = process.env.RESEND_FROM_EMAIL || "RivalDiff <onboarding@resend.dev>";
    const subject =
      report.status === "ALL_CLEAR"
        ? `[All Clear] RivalDiff Weekly Check: ${report.domain}`
        : `[Alert] ${report.domain}: ${report.changes[0]?.title ?? "Pricing/Positioning Change"}`;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [process.env.ALERT_TO_EMAIL],
        subject,
        html: formatEmailHtml(report),
      }),
    });
    if (res.ok) sent.push("resend");
  }

  return sent;
}
