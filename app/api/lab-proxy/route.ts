import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Some lab deployments send `X-Frame-Options: SAMEORIGIN/DENY`, which stops
 * them loading inside our in-site iframe. This route fetches the lab HTML,
 * strips the frame-blocking / restrictive CSP meta tags and adds a `<base>`
 * so the app's assets keep loading from the original origin (those assets
 * already allow cross-origin requests).
 *
 * Only the two known labs are proxied — the host allowlist prevents this from
 * becoming an open proxy.
 */
const ALLOWED_HOSTS = new Set([
  "designed-to-scale.vercel.app",
  "protocol-explorer-alpha.vercel.app",
  "testit3d.com",
  "engx3d.com",
]);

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

  if (targetUrl.protocol !== "https:" || !ALLOWED_HOSTS.has(targetUrl.hostname)) {
    return NextResponse.json({ error: "Host not allowed" }, { status: 403 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl.toString(), {
      redirect: "follow",
      cache: "no-store",
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
      },
    });
  } catch {
    return NextResponse.json({ error: "Upstream unreachable" }, { status: 502 });
  }

  if (!upstream.ok) {
    return NextResponse.json(
      { error: `Upstream responded ${upstream.status}` },
      { status: 502 },
    );
  }

  const contentType = upstream.headers.get("content-type") ?? "";

  if (!contentType.includes("text/html")) {
    const body = await upstream.arrayBuffer();
    return new NextResponse(body, {
      status: 200,
      headers: { "Content-Type": contentType || "application/octet-stream" },
    });
  }

  let html = stripBlockingMeta(await upstream.text());

  const origin = `${targetUrl.protocol}//${targetUrl.host}`;
  const baseTag = `<base href="${origin}/">`;

  if (/<head[^>]*>/i.test(html)) {
    html = html.replace(/<head[^>]*>/i, (match) => `${match}\n    ${baseTag}`);
  } else {
    html = `${baseTag}\n${html}`;
  }

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      // Explicitly allow same-origin framing. CSP `frame-ancestors` takes
      // precedence over any `X-Frame-Options: DENY` a host/CDN may inject,
      // so the proxied lab can always render inside our own iframe.
      "Content-Security-Policy": "frame-ancestors 'self'",
    },
  });
}
