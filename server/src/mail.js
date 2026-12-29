// Sends email through Brevo's HTTP API (free plan: 300 emails/day, no own domain needed, works on hosts that
// block SMTP ports). Set BREVO_API_KEY and MAIL_FROM (a sender email verified in Brevo) to turn it on.

export const mailEnabled = () => Boolean(process.env.BREVO_API_KEY && process.env.MAIL_FROM);

export async function sendMail({ to, name, subject, html, text }) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: process.env.MAIL_FROM_NAME || "Aurum Estates", email: process.env.MAIL_FROM },
      to: [{ email: to, name }],
      subject,
      htmlContent: html,
      textContent: text,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Brevo answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function resetEmail({ name, link }) {
  const n = escapeHtml(name);
  return {
    subject: "Reset your Aurum Estates password",
    text: `Hi ${name},\n\nOpen this link to choose a new password (valid for 30 minutes):\n${link}\n\nIf you didn't ask for this, ignore this email; your password stays the same.\n\nAurum Estates`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#222">
  <h2 style="margin:0 0 16px">Reset your password</h2>
  <p>Hi ${n},</p>
  <p>Click the button to choose a new password. The link is valid for 30 minutes.</p>
  <p style="margin:28px 0"><a href="${escapeHtml(link)}" style="background:#c9a45c;color:#000;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Choose a new password</a></p>
  <p style="color:#666;font-size:13px">If you didn't ask for this, ignore this email; your password stays the same.</p>
  <p style="color:#666;font-size:13px">Aurum Estates</p>
</div>`,
  };
}
