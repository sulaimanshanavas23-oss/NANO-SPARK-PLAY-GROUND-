export function isEmailDeliveryConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.PASSWORD_RESET_FROM);
}

export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string,
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.PASSWORD_RESET_FROM;
  if (!apiKey || !from) return false;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        subject: "Reset your Nano Spark admin password",
        text: [
          "A password reset was requested for your Nano Spark admin account.",
          "",
          "Open this link to choose a new password (valid for 15 minutes):",
          resetUrl,
          "",
          "If you did not request this, you can ignore this email.",
        ].join("\n"),
        html: `
          <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#111">
            <p style="font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#a07a00;font-weight:700">Nano Spark Admin</p>
            <h1 style="font-size:24px;margin:12px 0 8px">Reset your password</h1>
            <p style="font-size:14px;line-height:1.6;color:#444">A password reset was requested for your Nano Spark admin account. This link is valid for 15 minutes and can be used once.</p>
            <p style="margin:24px 0">
              <a href="${resetUrl}" style="background:#F5B800;color:#111;text-decoration:none;font-weight:700;font-size:14px;padding:12px 20px;border-radius:12px;display:inline-block">Choose a new password</a>
            </p>
            <p style="font-size:12px;line-height:1.6;color:#888">If you did not request this, you can safely ignore this email.</p>
          </div>
        `,
      }),
      cache: "no-store",
    });
    return response.ok;
  } catch {
    return false;
  }
}
