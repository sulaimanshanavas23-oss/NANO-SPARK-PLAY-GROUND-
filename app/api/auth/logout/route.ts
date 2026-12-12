import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/src/lib/auth/session";

export const runtime = "nodejs";

function clearSession(response: NextResponse) {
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

export async function POST() {
  return clearSession(NextResponse.json({ ok: true }));
}

export async function GET() {
  return clearSession(NextResponse.json({ ok: true }));
}
