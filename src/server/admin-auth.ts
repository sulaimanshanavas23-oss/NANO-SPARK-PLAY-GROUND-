import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { getAdminConfig } from "@/src/server/admin-config";
import { getPasswordOverride } from "@/src/server/auth-store";

export async function getActivePasswordHash(): Promise<string | null> {
  const override = await getPasswordOverride();
  if (override) return override;
  const { passwordHash } = getAdminConfig();
  return passwordHash || null;
}

export async function verifyAdminCredentials(
  email: string,
  password: string,
): Promise<boolean> {
  const config = getAdminConfig();
  if (!config.configured) return false;

  const candidate = email.trim().toLowerCase();
  const emailMatches = candidate === config.email;

  const activeHash = await getActivePasswordHash();
  if (!activeHash) return false;

  const passwordMatches = await bcrypt.compare(password, activeHash);
  return emailMatches && passwordMatches;
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function createResetToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
