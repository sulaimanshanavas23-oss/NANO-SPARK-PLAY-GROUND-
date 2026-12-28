import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_URLS = new Set([
  "https://designed-to-scale.vercel.app/",
  "https://protocol-explorer-alpha.vercel.app/",
  "https://testit3d.com/",
  "https://engx3d.com/",
  "https://well-kept-secrets.vercel.app/",
  "https://well-structured-queries.vercel.app/",
]);

const HTML_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 20;
const MAX_HTML_BYTES = 3_000_000;
const MAX_REDIRECT_HOPS = 2;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 60;

const htmlCache = new Map<string, { html: string; expires: number }>();
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

const RESPONSE_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
  "Content-Security-Policy": "frame-ancestors 'self'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

function isAllowedTarget(url: URL): boolean {
  if (url.protocol !== "https:") return false;
  if (url.username || url.password) return false;
  if (url.search || url.hash) return false;
  return ALLOWED_URLS.has(url.toString());
}

function checkRateLimit(request: Request): { limited: boolean; retryAfter: number } {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  if (rateBuckets.size > 2000) {
    for (const [key, bucket] of rateBuckets) {
      if (bucket.resetAt <= now) rateBuckets.delete(key);
    }
  }
  const existing = rateBuckets.get(ip);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { limited: false, retryAfter: 0 };
  }
  if (existing.count >= RATE_LIMIT) {
    return {
      limited: true,
      retryAfter: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return { limited: false, retryAfter: 0 };
}

function cacheHtml(key: string, html: string) {
  if (htmlCache.size >= MAX_CACHE_ENTRIES && !htmlCache.has(key)) {
    const oldest = htmlCache.keys().next().value;
    if (oldest) htmlCache.delete(oldest);
  }
  htmlCache.set(key, { html, expires: Date.now() + HTML_CACHE_TTL_MS });
}

function stripBlockingMeta(html: string) {
  return html
    .replace(
      /<meta[^>]*http-equiv\s*=\s*["']?content-security-policy["']?[^>]*>/gi,
      "",
    )
    .replace(
      /<meta[^>]*http-equiv\s*=\s*["']?x-frame-options["']?[^>]*>/gi,
      "",
    )
    .replace(/<base\b[^>]*>/gi, "");
}

async function fetchAllowedHtml(
  startUrl: URL,
): Promise<{ response: Response } | { error: string; status: number }> {
  let current = startUrl;
  for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop += 1) {
    let upstream: Response;
    try {
      upstream = await fetch(current.toString(), {
        redirect: "manual",
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
        headers: {
          Accept: "text/html,application/xhtml+xml",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
        },
      });
    } catch {
      return { error: "Upstream unreachable", status: 502 };
    }

    if (upstream.status >= 300 && upstream.status < 400) {
      const location = upstream.headers.get("location");
      if (!location) return { error: "Invalid upstream redirect", status: 502 };
      let next: URL;
      try {
        next = new URL(location, current);
      } catch {
        return { error: "Invalid upstream redirect", status: 502 };
      }
      if (!isAllowedTarget(next)) {
        return { error: "Redirect target not allowed", status: 502 };
      }
      current = next;
      continue;
    }

    if (!upstream.ok) {
      return {
        error: `Upstream responded ${upstream.status}`,
        status: 502,
      };
    }
    return { response: upstream };
  }
  return { error: "Too many upstream redirects", status: 502 };
}

export async function GET(request: Request) {
  const target = new URL(request.url).searchParams.get("url");
  if (!target) {
    return NextResponse.json({ error: "Missing url" }, { status: 400 });
  }

  let targetUrl: URL;
  try {
    targetUrl = new URL(target);
  } catch {
    return NextResponse.json({ error: "Invalid url" }, { status: 400 });
  }

  if (!isAllowedTarget(targetUrl)) {
    return NextResponse.json({ error: "URL not allowed" }, { status: 403 });
  }

  const limit = checkRateLimit(request);
  if (limit.limited) {
    return NextResponse.json(
      { error: "Too many requests. Please wait and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfter) },
      },
    );
  }

  const cacheKey = targetUrl.toString();
  const cached = htmlCache.get(cacheKey);
  if (cached && cached.expires > Date.now()) {
    return new NextResponse(cached.html, {
      status: 200,
      headers: RESPONSE_HEADERS,
    });
  }
  if (cached) htmlCache.delete(cacheKey);

  const fetched = await fetchAllowedHtml(targetUrl);
  if ("error" in fetched) {
    return NextResponse.json(
      { error: fetched.error },
      { status: fetched.status },
    );
  }
  const upstream = fetched.response;
  const contentType = upstream.headers.get("content-type") ?? "";

  if (!contentType.includes("text/html")) {
    return NextResponse.json(
      { error: "Upstream did not return HTML" },
      { status: 502 },
    );
  }

  const declaredLength = Number(upstream.headers.get("content-length") ?? "0");
  if (declaredLength > MAX_HTML_BYTES) {
    return NextResponse.json({ error: "Upstream response too large" }, { status: 502 });
  }

  let html: string;
  try {
    html = stripBlockingMeta(await upstream.text());
  } catch {
    return NextResponse.json({ error: "Upstream unreachable" }, { status: 502 });
  }
  if (html.length > MAX_HTML_BYTES) {
    return NextResponse.json({ error: "Upstream response too large" }, { status: 502 });
  }

  const origin = `${targetUrl.protocol}//${targetUrl.host}`;
  const baseTag = `<base href="${origin}/">`;

  if (/<head[^>]*>/i.test(html)) {
    html = html.replace(/<head[^>]*>/i, (match) => `${match}\n    ${baseTag}`);
  } else {
    html = `${baseTag}\n${html}`;
  }

  cacheHtml(cacheKey, html);

  return new NextResponse(html, { status: 200, headers: RESPONSE_HEADERS });
}
