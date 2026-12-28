import { NextResponse } from "next/server";
import { getAdminConfig, getRequestIp } from "@/src/server/admin-config";
import { getActivePasswordHash, verifyAdminCredentials } from "@/src/server/admin-auth";
import {
  clearFailures,
  isRateLimited,
  recordFailure,
} from "@/src/server/rate-limit";
import {
  REMEMBER_DURATION_SECONDS,
  SESSION_COOKIE,
  SESSION_DURATION_SECONDS,
  createSessionToken,
  passwordVersion,
} from "@/src/lib/auth/session";
import {
  MOCK_ADMIN_EMAIL,
  MOCK_PASSWORD_VERSION,
  getMockSessionSecret,
  isMockLoginEnabled,
} from "@/src/lib/auth/mock-session";

export const runtime = "nodejs";

const GENERIC_ERROR = "Invalid email or password.";

export async function POST(request: Request) {
  const config = getAdminConfig();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { email, password, remember, mock } = body as {
    email?: unknown;
    password?: unknown;
    remember?: unknown;
    mock?: unknown;
  };

  const mockSignIn = isMockLoginEnabled() && mock === true;

  if (!config.configured && !mockSignIn) {
    return NextResponse.json(
      {
        error:
          "Admin authentication is not configured on this server. Add the admin environment variables and try again.",
      },
      { status: 503 },
    );
  }

  if (!mockSignIn) {
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      email.length > 254 ||
      password.length > 200 ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { error: "Enter your admin email and password." },
        { status: 400 },
      );
    }
  }

  const ip = getRequestIp(request);
  const limit = isRateLimited(ip);
  if (limit.limited) {
    return NextResponse.json(
      {
        error:
          "Too many sign-in attempts. Please wait a few minutes and try again.",
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const valid = mockSignIn
    ? true
    : await verifyAdminCredentials(email as string, password as string);

  if (!valid) {
    recordFailure(ip);
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 401 });
  }

  clearFailures(ip);

  let secret: string;
  let subject: string;
  let version: string;

  if (mockSignIn) {
    secret = await getMockSessionSecret();
    subject = MOCK_ADMIN_EMAIL;
    version = MOCK_PASSWORD_VERSION;
  } else {
    const activeHash = await getActivePasswordHash();
    if (!activeHash) {
      return NextResponse.json(
        { error: "Admin authentication is not configured on this server." },
        { status: 503 },
      );
    }
    secret = config.secret;
    subject = config.email;
    version = await passwordVersion(activeHash, secret);
  }

  const maxAge =
    remember === true ? REMEMBER_DURATION_SECONDS : SESSION_DURATION_SECONDS;
  const issuedAt = Math.floor(Date.now() / 1000);

  const token = await createSessionToken(
    {
      sub: subject,
      role: "admin",
      iat: issuedAt,
      exp: issuedAt + maxAge,
      pv: version,
    },
    secret,
  );

  const response = NextResponse.json({
    ok: true,
    mock: mockSignIn,
    expiresIn: maxAge,
  });
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });

  return response;
}
