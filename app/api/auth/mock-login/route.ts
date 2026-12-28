import { NextResponse } from "next/server";
import {
  MOCK_ADMIN_EMAIL,
  MOCK_PASSWORD_VERSION,
  getMockSessionSecret,
  isMockLoginEnabled,
} from "@/src/lib/auth/mock-session";
import {
  SESSION_COOKIE,
  SESSION_DURATION_SECONDS,
  createSessionToken,
} from "@/src/lib/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeNextPath(value: string | null): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return "/playground";
  }
  return value;
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const nextPath = safeNextPath(requestUrl.searchParams.get("next"));

  if (!isMockLoginEnabled()) {
    return NextResponse.redirect(
      new URL(`/admin?next=${encodeURIComponent(nextPath)}`, request.url),
    );
  }

  const secret = await getMockSessionSecret();
  const issuedAt = Math.floor(Date.now() / 1000);
  const maxAge = SESSION_DURATION_SECONDS;
  const token = await createSessionToken(
    {
      sub: MOCK_ADMIN_EMAIL,
      role: "admin",
      iat: issuedAt,
      exp: issuedAt + maxAge,
      pv: MOCK_PASSWORD_VERSION,
    },
    secret,
  );

  const response = NextResponse.redirect(new URL(nextPath, request.url));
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
