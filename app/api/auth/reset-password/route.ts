import { NextResponse } from "next/server";
import { getAdminConfig, getRequestIp } from "@/src/server/admin-config";
import { getActivePasswordHash, hashPassword, hashResetToken } from "@/src/server/admin-auth";
import {
  resetStorageAvailable,
  setPasswordOverride,
  takeResetToken,
} from "@/src/server/auth-store";
import { isRateLimited, recordFailure } from "@/src/server/rate-limit";

export const runtime = "nodejs";

const INVALID_TOKEN =
  "This reset link is invalid, has expired, or has already been used.";

export async function POST(request: Request) {
  const config = getAdminConfig();
  if (!config.configured) {
    return NextResponse.json(
      { error: "Admin authentication is not configured on this server." },
      { status: 503 },
    );
  }

  if (!resetStorageAvailable()) {
    return NextResponse.json(
      {
        error:
          "Password reset storage is not configured on this deployment. Contact the site owner.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { token, password } = body as {
    token?: unknown;
    password?: unknown;
  };

  if (typeof token !== "string" || token.length < 20 || token.length > 512) {
    return NextResponse.json({ error: INVALID_TOKEN }, { status: 400 });
  }

  if (typeof password !== "string" || password.length < 8 || password.length > 200) {
    return NextResponse.json(
      { error: "Choose a password with at least 8 characters." },
      { status: 400 },
    );
  }

  const ip = getRequestIp(request);
  const limitKey = `reset:${ip}`;
  const limit = isRateLimited(limitKey);
  if (limit.limited) {
    return NextResponse.json(
      {
        error:
          "Too many reset attempts. Please wait a few minutes and try again.",
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }
  recordFailure(limitKey);

  const tokenHash = hashResetToken(token);
  const record = await takeResetToken(tokenHash);

  if (!record || record.exp <= Math.floor(Date.now() / 1000)) {
    return NextResponse.json({ error: INVALID_TOKEN }, { status: 400 });
  }

  if (record.email.toLowerCase() !== config.email) {
    return NextResponse.json({ error: INVALID_TOKEN }, { status: 400 });
  }

  const newHash = await hashPassword(password);
  const saved = await setPasswordOverride(newHash);

  if (!saved) {
    return NextResponse.json(
      {
        error:
          "Password reset storage is unavailable right now. Please try again later.",
      },
      { status: 503 },
    );
  }

  // Confirm the stored credential is the new one before reporting success.
  const activeHash = await getActivePasswordHash();
  if (activeHash !== newHash) {
    return NextResponse.json(
      { error: "Could not update the admin password. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Your admin password has been updated. You can sign in now.",
  });
}
