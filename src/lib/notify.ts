import "server-only";

const RESEND_KEY = process.env.RESEND_API_KEY;
const FROM = process.env.NOTIFY_FROM ?? "Aashavahini Website <onboarding@resend.dev>";
const TO = process.env.NOTIFY_TO;

export const emailConfigured = () => !!RESEND_KEY;

export const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Emails the team about a new submission. Silently skipped when not configured. */
export async function notifyTeam(subject: string, fields: Record<string, unknown>) {
  if (!RESEND_KEY || !TO) return;

  const rows = Object.entries(fields)
    .map(([k, v]) => {
      const value = Array.isArray(v) ? v.join(", ") : String(v ?? "");
      return `<tr><td style="padding:6px 12px;color:#5b6577;vertical-align:top">${escape(k)}</td><td style="padding:6px 12px">${escape(value)}</td></tr>`;
    })
    .join("");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: TO.split(",").map((s) => s.trim()),
        subject,
        html: `<h2 style="font-family:sans-serif;color:#082a66">${escape(subject)}</h2><table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">${rows}</table>`,
      }),
    });
    if (!res.ok) console.error("Resend error", res.status, await res.text());
  } catch (err) {
    console.error("Email notification failed", err);
  }
}

/** Sends one email. Throws on failure so callers can record and retry it. */
export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  if (!RESEND_KEY) throw new Error("Email is not configured (RESEND_API_KEY).");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, html }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

/** Simple branded wrapper for donor-facing emails. */
export function donorEmailHtml(title: string, paragraphs: string[]) {
  const body = paragraphs.map((p) => `<p style="margin:0 0 14px;line-height:1.6">${p}</p>`).join("");
  return `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1c2434;max-width:560px">
<h2 style="color:#082a66;margin:0 0 16px">${escape(title)}</h2>${body}
<p style="margin:24px 0 0;color:#5b6577;font-size:13px">Aashavahini Foundation · Flowing Hope, Uplifting Lives</p></div>`;
}
