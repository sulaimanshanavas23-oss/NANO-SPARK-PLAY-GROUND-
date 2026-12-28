import { verifySessionToken, type AdminSessionPayload } from "./session";

export const MOCK_ADMIN_EMAIL = "demo@nanospark.dev";

export const MOCK_PASSWORD_VERSION = "mocklogin";

let cachedSecret: Promise<string> | null = null;

export function isMockLoginEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.ADMIN_MOCK_LOGIN === "true"
  );
}

export function getMockSessionSecret(): Promise<string> {
  if (cachedSecret) return cachedSecret;
  cachedSecret = (async () => {
    const base = process.env.AUTH_SECRET;
    if (base) {
      const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(`nano-spark-mock-session-v1:${base}`),
      );
      return Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
    }
    return crypto.randomUUID() + crypto.randomUUID();
  })();
  return cachedSecret;
}

export async function verifyMockSession(
  token: string | undefined | null,
): Promise<AdminSessionPayload | null> {
  if (!token || !isMockLoginEnabled()) return null;
  const session = await verifySessionToken(token, await getMockSessionSecret());
  if (!session || session.pv !== MOCK_PASSWORD_VERSION) return null;
  return session;
}
