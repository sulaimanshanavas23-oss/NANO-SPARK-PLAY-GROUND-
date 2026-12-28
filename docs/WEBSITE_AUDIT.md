# Website Audit — Nano Spark Playground

Date: 2026-12-28

## Scope
Full audit of the existing Next.js 15 App Router site (no new pages/sections invented).

## Route inventory (verified)
| Route | Purpose | Notes |
| --- | --- | --- |
| `/` | Hero + 3D campus | GSAP/Framer hero, R3F campus |
| `/playground` | Admin-gated lab workspace | Redirects to `/admin?next=/playground` when signed out |
| `/explore` | Lab catalogue | 22 labs |
| `/tools` | Tool stations | 16 tools |
| `/learn` | Learning overview | Learning pathway content |
| `/about` | Company/founder story | Gold CTA |
| `/feedback` | Feedback form + wall | Star rating, confetti on success |
| `/contact` | Contact card + form | FormSubmit -> Gmail, WhatsApp fallback |
| `/dashboard` | Student progress/favourites | Local + optional Supabase cloud |
| `/auth` | Student auth | Optional Supabase |
| `/admin` (+ `/admin/login`, `/admin/reset`) | Admin auth/reset | bcrypt + HMAC session cookie |
| `/terms`, `/cookies` | Legal | Static |

## Sections that do NOT exist in this codebase
- Separate Projects, Community, Showroom pages
- Quiz Generator (mentioned in copy only; quiz UI absent; `components/projects/project-gallery.tsx` is orphaned)
- Robotic arm 3D model
- Destructive-account actions (no Hold-to-Confirm target)
- Gated simulation (no Slide-to-Unlock target)
- Site-wide dark mode (implemented instead as Day/Night 3D campus lighting, not a site theme)

These are documented rather than invented.

## Functional/content findings fixed
1. `components/dashboard/dashboard-view.tsx`: "Labs explored" showed `${explored}/7` while the catalogue has `labs.length` (22) labs. Now uses `labs.length`; heading made dynamic.
2. `components/about/gold-cta.tsx`: secondary CTA labelled "Explore Careers" linked to `/contact` with no careers content. Relabelled "Partner with us" (still `/contact`).
3. `app/contact/page.tsx`: LinkedIn/Instagram/YouTube social links were `href="#"` placeholders. Now rendered as disabled "coming soon" items instead of fake links; verified GitHub link remains.
4. Navigation search: icon-only trigger replaced by click-to-expand inline search field + Ctrl/Cmd+K; search dialog now closes on Escape and accepts an initial query.
5. Contact form lacked success feedback animation; now reuses the site's Confetti and adds error shake. Email address has a Copy button.
6. Tool detail modal lacked Escape handling; added Escape close + body scroll lock.
7. Campus stage controls lacked tooltips on several icon buttons; added `title` + `aria-label` / `aria-pressed` where relevant.

## Architecture notes
- Styling: Tailwind + custom CSS in `app/globals.css`; brand yellow `#FFC107`, ink `#111111`, warm `#F7F7F5`.
- 3D: React Three Fiber + Drei; procedural lab models in `components/campus/lab-models.tsx`; optional GLB overlay via `model-viewer`.
- State: `src/lib/store/app-provider.tsx` (localStorage + optional Supabase sync).
- Button system: new shared `components/shared/action-button.tsx`; legacy `components/shared/button.tsx` (`buttonClass`) retained for admin/forms compatibility.
- Auth: admin HMAC cookie session (`src/lib/auth/session.ts`); mock login currently enabled by default so clicking Enter Playground auto-signs in (set `ADMIN_MOCK_LOGIN=disabled` to restore real admin login); student cloud sync via Supabase RLS.
