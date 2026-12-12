import { NextResponse } from "next/server";
import { getAdminConfig, getRequestIp } from "@/src/server/admin-config";
import { createResetToken, hashResetToken } from "@/src/server/admin-auth";
import {
  describeResetStorage,
  resetStorageAvailable,
  saveResetToken,
} from "@/src/server/auth-store";
import { isEmailDeliveryConfigured, sendPasswordResetEmail } from "@/src/server/email";
import { isRateLimited, recordFailure } from "@/src/server/rate-limit";

export const runtime = "nodejs";

const RESET_TTL_SECONDS = 15 * 60;
const GENERIC_MESSAGE =
  "If this email belongs to the Nano Spark administrator, a password reset link has been sent.";

export async function POST(request: Request) {
  const config = getAdminConfig();
  if (!config.configured) {
    return NextResponse.json(
      { error: "Admin authentication is not configured on this server." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email =
    body && typeof body === "object" && typeof (body as { email?: unknown }).email === "string"
      ? ((body as { email: string }).email ?? "").trim().toLowerCase()
      : "";

  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid admin email address." },
      { status: 400 },
    );
  }

  const ip = getRequestIp(request);
  const limitKey = `forgot:${ip}`;
  const limit = isRateLimited(limitKey);
  if (limit.limited) {
    return NextResponse.json(
      {
        error:
          "Too many reset requests. Please wait a few minutes and try again.",
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }
  recordFailure(limitKey);

  const deliveryConfigured = isEmailDeliveryConfigured();
  const storageAvailable = resetStorageAvailable();
  let devResetUrl: string | undefined;

  if (email === config.email && storageAvailable) {
    const token = createResetToken();
    const tokenHash = hashResetToken(token);
    const saved = await saveResetToken(
      tokenHash,
      config.email,
      RESET_TTL_SECONDS,
    );

    if (saved) {
      const requestOrigin = new URL(request.url).origin;
      const origin =
        process.env.NODE_ENV !== "production"
          ? requestOrigin
          : config.appUrl || requestOrigin;
      const resetUrl = `${origin}/admin/reset?token=${encodeURIComponent(token)}`;

      if (deliveryConfigured) {
        await sendPasswordResetEmail(config.email, resetUrl);
      }

      if (!deliveryConfigured && process.env.NODE_ENV !== "production") {
        devResetUrl = resetUrl;
      }
    }
  }

  return NextResponse.json({
    ok: true,
    message: GENERIC_MESSAGE,
    delivery: deliveryConfigured ? "email" : "unconfigured",
    storage: describeResetStorage(),
    ...(devResetUrl ? { devResetUrl } : {}),
  });
}
