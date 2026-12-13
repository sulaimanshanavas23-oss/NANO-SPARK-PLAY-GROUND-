import { verifySessionToken, type AdminSessionPayload } from "./session";

/**
 * Demo / preview sign-in. Enabled by default so the login can be opened
 * without credentials; set ADMIN_MOCK_LOGIN=false to disable it.
 */
export const MOCK_ADMIN_EMAIL = "demo@nanospark.dev";

export const MOCK_SESSION_SECRET =
  "nano-spark-demo-mock-login-secret-2026-do-not-use-in-production";

export const MOCK_PASSWORD_VERSION = "mocklogin";

export function isMockLoginEnabled(): boolean {
  return process.env.ADMIN_MOCK_LOGIN !== "false";
}

export async function verifyMockSession(
  token: string | undefined | null,
): Promise<AdminSessionPayload | null> {
  if (!token || !isMockLoginEnabled()) return null;
  const session = await verifySessionToken(token, MOCK_SESSION_SECRET);
  if (!session || session.pv !== MOCK_PASSWORD_VERSION) return null;
  return session;
}
