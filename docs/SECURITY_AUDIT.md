# Security Audit & Fixes

Date: 2026-12-28

## Critical/high findings addressed
### 1. Mock admin login enabled by default (critical)
**Before:** `isMockLoginEnabled()` returned `process.env.ADMIN_MOCK_LOGIN !== "false"` — mock admin login was enabled whenever the variable was absent, including production. A hardcoded signing secret (`MOCK_SESSION_SECRET`) lived in source, and the login route accepted `mock: true`.

**After (temporary demo override, current):**
- Clicking Enter Playground routes through `GET /api/auth/mock-login?next=...`, which issues an 8-hour HTTP-only demo admin cookie and redirects back (preserving the lab query string). No email/password is requested. Works in every environment.
- `isMockLoginEnabled()` returns `ADMIN_MOCK_LOGIN !== "disabled"` — **enabled for the current demo in every environment, even if an older `ADMIN_MOCK_LOGIN=false` variable is still set in hosting**. Set `ADMIN_MOCK_LOGIN=disabled` to restore the real admin login gate (`/admin` + credentials).
- The earlier hardcoded secret was removed. `getMockSessionSecret()` derives a SHA-256 key from `AUTH_SECRET` (or a deterministic public demo fallback if absent, preventing multi-instance session loss). Mock and real admin sessions use separate derived keys.
- `verifyMockSession`, `/api/auth/login`, and `/api/auth/mock-login` use the derived secret.
- `.env.example` documents the demo default and how to disable it.
- **Accepted risk (temporary):** anyone can obtain the demo admin session, which unlocks `/playground` and causes `/admin` to show the authorized state. Do not treat playground or admin as protected while this is enabled; set `ADMIN_MOCK_LOGIN=disabled` before storing sensitive data. Previously documented production block is intentionally suspended per current request.

### 2. Lab proxy hardening (high)
**Before:** Host-only allowlist, automatic redirect following (`redirect: "follow"`), unbounded cache, no rate limit, returned non-HTML upstream bytes, static shared browser UA.

**After (`app/api/lab-proxy/route.ts`):**
- Exact HTTPS URL allowlist (6 proxied lab URLs, no query/hash/userinfo) instead of host-only.
- `redirect: "manual"` with validation of every Location against the same exact allowlist (max 2 hops). Redirects outside allowlist are rejected.
- Only `text/html` upstream responses proxied (others rejected with 502 rather than acting as a generic asset proxy).
- 10s upstream timeout via `AbortSignal.timeout`, 3 MB response cap (declared + actual).
- In-memory rate limit: 60 requests/minute/IP with `Retry-After`; stale buckets pruned.
- Cache bounded to 20 entries with TTL; expired entries removed.
- Added `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer`; retains `frame-ancestors 'self'`.

### 3. Sandboxed lab iframes (high)
**Before:** `LabEmbed` rendered iframes with no `sandbox` attribute, allowing proxied labs full script/popup/top-navigation capability inside the site origin.

**After:**
- `LabEmbed` accepts `sandbox`, defaults to a practical allowlist including `allow-same-origin` for direct lab apps.
- Proxied labs (`PROXIED_LABS`) are rendered **without** `allow-same-origin`:
  `allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals allow-presentation`.
- CSP `frame-src` now explicitly lists all 22 lab origins.

### 4. Logout via GET (medium)
- Removed `GET /api/auth/logout` handler; logout is POST-only. Verified both client callers already use POST.

### 5. Security headers / CSP (medium)
`next.config.ts` now sets on all routes:
- `Content-Security-Policy` (default-src self; script-src self + inline + ajax.googleapis.com for model-viewer; style-src self + inline; img-src self/data/blob/https; font-src self/data; connect-src self + FormSubmit + googleapis/gstatic + Supabase REST/WS when configured; frame-src self + 22 lab origins; worker-src self/blob; object-src none; base-uri self; form-action self; frame-ancestors self). `unsafe-eval` only in non-production for Next dev.
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(self), microphone=(self), geolocation=(), payment=(), usb=()`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `poweredByHeader: false`

Verified with `next start` + `curl -I`: headers present and `/` returns 200.

### 6. Supabase RLS hardening (`supabase/schema.sql`)
- Added `UPDATE` RLS policy for `favorites` (required for upsert sync) scoped to `auth.uid() = user_id`.
- Added `WITH CHECK` to profile/progress updates and length checks on `item_id`/`lab_id`; non-negative `visits`.
- Existing select/insert/delete policies retained.
- Reminder: apply the SQL to existing Supabase projects manually; schema.sql is not auto-migrated.

## Residual risks / recommendations
- **In-memory rate limits/locks** (login, forgot/reset, lab-proxy) are per-instance and reset on serverless cold starts; use Upstash/Vercel KV for distributed enforcement in production.
- CSP uses `'unsafe-inline'` for scripts/styles (Next.js inline hydration/style requirements). A nonce-based CSP would require middleware and is a future hardening step.
- Sandboxed proxied iframes without `allow-same-origin` may break labs that rely on origin storage/cookies; test each proxied lab visually. Security was prioritized per requirements.
- Student Supabase anon key is public by design; ensure RLS policies are applied and never place a service-role key in `NEXT_PUBLIC_*`.
- Contact/feedback forms post directly to FormSubmit from the browser; FormSubmit's CAPTCHA/activation is the abuse control on that path.
- Rotate `AUTH_SECRET`/admin credentials if they were ever committed or shared; `.env.local` remains gitignored.
