import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminConfig } from "@/src/server/admin-config";
import { getActivePasswordHash } from "@/src/server/admin-auth";
import {
  SESSION_COOKIE,
  passwordVersion,
  verifySessionToken,
} from "@/src/lib/auth/session";

export const runtime = "nodejs";

export async function GET() {
  const config = getAdminConfig();
  if (!config.configured) {
    return NextResponse.json(
      { authenticated: false, configured: false },
      { status: 200 },
    );
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const session = token
    ? await verifySessionToken(token, config.secret)
    : null;

  if (!session) {
    return NextResponse.json(
      { authenticated: false, configured: true },
      { status: 200 },
    );
  }

  const activeHash = await getActivePasswordHash();
  const version = activeHash
    ? await passwordVersion(activeHash, config.secret)
    : null;

  if (!version || session.pv !== version) {
    const response = NextResponse.json(
      { authenticated: false, configured: true },
      { status: 200 },
    );
    response.cookies.set({
      name: SESSION_COOKIE,
      value: "",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  }

  return NextResponse.json({
    authenticated: true,
    configured: true,
    email: session.sub,
    expiresAt: session.exp,
  });
}
