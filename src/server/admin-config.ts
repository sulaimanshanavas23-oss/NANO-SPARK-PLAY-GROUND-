export type AdminConfig = {
  email: string;
  passwordHash: string;
  secret: string;
  appUrl: string;
  configured: boolean;
};

export function getAdminConfig(): AdminConfig {
  const email = (process.env.NANO_ADMIN_EMAIL ?? "").trim().toLowerCase();
  const passwordHash = (process.env.NANO_ADMIN_PASSWORD_HASH ?? "").trim();
  const secret = (process.env.AUTH_SECRET ?? "").trim();
  const appUrl = (
    process.env.APP_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    ""
  ).replace(/\/+$/, "");

  return {
    email,
    passwordHash,
    secret,
    appUrl,
    configured: Boolean(email && passwordHash && secret.length >= 32),
  };
}

export function getRequestIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("cf-connecting-ip")?.trim() ||
    "local"
  );
}
