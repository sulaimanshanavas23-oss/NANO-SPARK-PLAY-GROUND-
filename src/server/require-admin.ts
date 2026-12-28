import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminConfig } from "@/src/server/admin-config";
import { getActivePasswordHash } from "@/src/server/admin-auth";
import {
  SESSION_COOKIE,
  passwordVersion,
  verifySessionToken,
  type AdminSessionPayload,
} from "@/src/lib/auth/session";
import {
  isMockLoginEnabled,
  verifyMockSession,
} from "@/src/lib/auth/mock-session";

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  const mockSession = await verifyMockSession(token);
  if (mockSession) return mockSession;

  const config = getAdminConfig();
  if (!config.configured) return null;

  if (!token) return null;

  const session = await verifySessionToken(token, config.secret);
  if (!session) return null;

  const activeHash = await getActivePasswordHash();
  if (!activeHash) return null;

  const version = await passwordVersion(activeHash, config.secret);
  if (session.pv !== version) return null;

  return session;
}

export async function requireAdminSession(
  nextPath = "/playground",
): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    if (isMockLoginEnabled()) {
      redirect(`/api/auth/mock-login?next=${encodeURIComponent(nextPath)}`);
    }
    redirect(`/admin?next=${encodeURIComponent(nextPath)}`);
  }
  return session;
}
