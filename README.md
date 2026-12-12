# Nano Spark Playground

The interactive 3D learning ecosystem by Nano Spark. The app pairs a public
student experience with a protected admin console featuring an interactive
13-lab isometric universe.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS, Framer Motion, GSAP
- React Three Fiber, Drei, Three.js
- Supabase (optional, public student flow only)
- bcrypt + HMAC-signed HTTP-only sessions for the admin console

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000/admin to sign in.

### Admin authentication

The admin console is a single-account, server-verified login. Sessions are
stateless HMAC-SHA256 tokens stored in the HttpOnly `nano_admin_session`
cookie (8 hours, or 30 days with "Remember me"). Password resets bump a
password version so existing sessions are invalidated.

Generate the password hash:

```bash
ADMIN_PASSWORD="your-strong-password" npm run hash:password
```

Copy the **escaped** value into `NANO_ADMIN_PASSWORD_HASH` in `.env.local`.
Next.js expands `$` inside env values, so every `$` in the bcrypt hash must be
escaped as `\$` locally. On Vercel, paste the raw 60-character hash instead.

Required variables:

| Variable | Purpose |
| --- | --- |
| `NANO_ADMIN_EMAIL` | The single authorized admin email |
| `NANO_ADMIN_PASSWORD_HASH` | bcrypt hash of the admin password |
| `AUTH_SECRET` | Random 32+ char secret used to sign session cookies |
| `APP_URL` | Public URL used in password-reset links |

Optional variables:

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Enables password-reset email delivery |
| `PASSWORD_RESET_FROM` | From address for reset emails |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Upstash Redis or Vercel KV store for reset tokens and password overrides |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public student experience |

Without Resend, reset emails are not sent and the UI reports that delivery is
not configured. Locally, a development reset link is shown and tokens are kept
in a gitignored `.data/` store. Vercel's filesystem is read-only, so production
password changes require a KV store; without one the app reports storage as
unavailable instead of pretending the reset succeeded.

Routes:

- `POST /api/auth/login` — verify credentials and set the session cookie
- `POST /api/auth/logout` — clear the session cookie
- `GET /api/auth/session` — current session state
- `POST /api/auth/forgot-password` — create a single-use reset link
- `POST /api/auth/reset-password` — consume a token and update the password
- `/admin` — login screen
- `/admin/reset` — password reset screen
- `/playground` — protected admin playground

## Scripts

```bash
npm run dev        # development server
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run hash:password
```

## Deploying to Vercel

1. Link the repository to the Vercel project (`vercel link`).
2. Add the required env vars for Production, Preview and Development:
   `NANO_ADMIN_EMAIL`, `NANO_ADMIN_PASSWORD_HASH` (raw hash), `AUTH_SECRET`,
   `APP_URL`. Add the optional Resend and KV variables if reset emails are
   needed in production.
3. Deploy with `vercel --prod`.
4. Verify `/admin` loads, login succeeds, and `/playground` redirects when
   signed out.

## Database

The admin console intentionally does not use Supabase; it stores a single
account from environment variables. Supabase remains optional for the public
student experience. No database migrations are required for admin auth.
Locally, reset state lives in `.data/nano-admin-auth.json`, which is gitignored
and safe to delete to restore the environment-configured password.
