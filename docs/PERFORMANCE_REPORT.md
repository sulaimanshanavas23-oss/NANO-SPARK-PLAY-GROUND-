# Performance Report

Date: 2026-12-28

## Verified in this pass
- `npm run typecheck` — passed (0 errors).
- `npm run lint` — passed (0 errors, 0 warnings after cleanup).
- `npm run build` — passed (Next.js 15.5.29, 23 pages/route entries generated).
- `next start` smoke check — `/` returned HTTP 200 with all security headers; server shut down after check.
- No new npm dependencies added.

## Build size snapshot (from `next build`)
| Route | Route size | First Load JS |
| --- | --- | --- |
| `/` | 1.94 kB | 591 kB |
| `/explore` | 244 B | 541 kB |
| `/playground` | 6.25 kB | 528 kB |
| `/dashboard` | 9.41 kB | 246 kB |
| `/tools` | 8.81 kB | 293 kB |
| `/about` | 15.5 kB | 175 kB |
| `/contact` | 4.24 kB | 164 kB |
| `/feedback` | 7.66 kB | 155 kB |
| Shared chunks | — | 103 kB |

The large `/` and `/explore` bundles are dominated by pre-existing R3F/Three.js/Drei 3D campus and model code; no new 3D libraries were added.

## Improvements made with performance impact
- Shared action components keep Framer Motion off the base button element; magnetic/tilt/burst animations are isolated and skipped under reduced motion and (for tilt) touch.
- Rover/electronics simulation only creates extra point lights when toggled on; base models keep their previous animation cost.
- `FlowWire` creates curves via `useMemo` and animates emissive intensity only, avoiding geometry rebuilds per frame.
- Lab proxy:
  - HTML cache bounded to 20 entries (prevents unbounded memory growth).
  - Upstream timeout 10s and max 3 MB response size (prevents hung/large fetches).
  - Exact allowlist reduces cache-key cardinality.
  - Rate limit (60 req/min/IP) protects upstream and server.
- Security headers add negligible overhead.
- Tool modal now locks body scroll only while open and cleans up its listener.

## Recommendations (not verified here)
- Add manual Lighthouse/Core Web Vitals run on production deployment; canvas/WebGL pages need real-device measurement.
- Consider dynamically importing heavier viewer panels or deferring model-viewer script until a 3D hotspot interaction if LCP on `/` regresses in the field.
- Existing in-memory login/reset rate limiters and the new proxy limiter are per-instance; use Upstash/Vercel KV for distributed rate limiting if traffic grows.
- Continue using `next/image` with existing sizes/format configuration; avoid adding large uncompressed GLB assets.
- Monitor Vercel function logs for lab-proxy 429/502 rates after deployment.
