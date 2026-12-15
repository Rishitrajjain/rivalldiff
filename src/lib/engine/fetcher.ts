import net from "net";

export interface FetchResult {
  ok: boolean;
  url: string;
  html?: string;
  statusCode?: number;
  error?: string;
}

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }

  if (net.isIP(lower)) {
    const parts = lower.split(".").map(Number);
    if (parts.length === 4) {
      if (parts[0] === 10) return true;
      if (parts[0] === 127) return true;
      if (parts[0] === 169 && parts[1] === 254) return true;
      if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
      if (parts[0] === 192 && parts[1] === 168) return true;
    }
    if (lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("fe80")) {
      return true;
    }
  }

  return false;
}

export function normalizeTargetUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const parsed = new URL(withProtocol);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http and https URLs are supported.");
  }
  if (isBlockedHostname(parsed.hostname)) {
    throw new Error("Local or private network URLs are not permitted.");
  }
  return parsed.toString();
}

export async function fetchPageHtml(rawUrl: string, timeoutMs = 12000): Promise<FetchResult> {
  let normalizedUrl: string;
  try {
    normalizedUrl = normalizeTargetUrl(rawUrl);
  } catch (err) {
    return {
      ok: false,
      url: rawUrl,
      error: err instanceof Error ? err.message : "Invalid URL",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(normalizedUrl, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if (!response.ok) {
      const hint =
        response.status === 403 || response.status === 429 || response.status === 503
          ? " (Site may use bot protection — paste the page HTML directly in 'Paste HTML' mode to analyze it.)"
          : "";
      return {
        ok: false,
        url: normalizedUrl,
        statusCode: response.status,
        error: `Target returned HTTP ${response.status}${hint}`,
      };
    }

    const html = await response.text();
    if (html.length < 100) {
      return {
        ok: false,
        url: normalizedUrl,
        statusCode: response.status,
        error: "Page returned empty or minimal HTML.",
      };
    }

    return {
      ok: true,
      url: normalizedUrl,
      statusCode: response.status,
      html,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return {
      ok: false,
      url: normalizedUrl,
      error: isAbort
        ? `Request timed out after ${Math.round(timeoutMs / 1000)}s.`
        : err instanceof Error
          ? err.message
          : "Network error while fetching URL.",
    };
  } finally {
    clearTimeout(timer);
  }
}
