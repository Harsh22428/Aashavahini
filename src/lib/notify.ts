import "server-only";

const RESEND_KEY = process.env.RESEND_API_KEY;
const FROM = process.env.NOTIFY_FROM ?? "Aashavahini Website <onboarding@resend.dev>";
const TO = process.env.NOTIFY_TO;

const escape = (s: string) =>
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
