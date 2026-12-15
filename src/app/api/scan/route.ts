import { NextResponse } from "next/server";
import { extractSemanticSnapshot } from "@/lib/engine/extractor";
import { fetchPageHtml } from "@/lib/engine/fetcher";
import { formatSnapshotTeardown } from "@/lib/engine/notifier";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { url?: string; html?: string };
    const rawUrl = body.url?.trim() || "";
    const rawHtml = body.html?.trim() || "";

    if (!rawUrl && !rawHtml) {
      return NextResponse.json(
        { error: "Provide either a competitor URL or raw HTML to analyze." },
        { status: 400 }
      );
    }

    if (rawHtml) {
      if (rawHtml.length > 2_000_000) {
        return NextResponse.json(
          { error: "HTML payload exceeds 2 MB limit." },
          { status: 413 }
        );
      }
      const targetUrl = rawUrl || "https://pasted-page.local/pricing";
      const snapshot = extractSemanticSnapshot(rawHtml, targetUrl);
      return NextResponse.json({
        ok: true,
        source: "html",
        snapshot,
        markdown: formatSnapshotTeardown(snapshot),
      });
    }

    const fetched = await fetchPageHtml(rawUrl, 12000);
    if (!fetched.ok || !fetched.html) {
      return NextResponse.json(
        {
          ok: false,
          error: fetched.error || "Failed to fetch page.",
          statusCode: fetched.statusCode,
        },
        { status: 422 }
      );
    }

    const snapshot = extractSemanticSnapshot(fetched.html, fetched.url);
    return NextResponse.json({
      ok: true,
      source: "live",
      snapshot,
      markdown: formatSnapshotTeardown(snapshot),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Unexpected error while scanning page.",
      },
      { status: 500 }
    );
  }
}
