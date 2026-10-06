import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

// Dev-only signing for locally stored screenshots (Supabase signs its own URLs in production).
const secret = process.env.ADMIN_SESSION_SECRET || randomBytes(32).toString("hex");
const TTL_MS = 10 * 60_000;

const sign = (p: string, exp: number) => createHmac("sha256", secret).update(`${p}.${exp}`).digest("base64url");

export function signLocalScreenshot(p: string) {
  const exp = Date.now() + TTL_MS;
  const q = new URLSearchParams({ path: p, exp: String(exp), sig: sign(p, exp) });
  return `/api/admin/qr-payments/screenshot?${q}`;
}

export function verifyLocalScreenshot(p: string, exp: number, sig: string) {
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const a = Buffer.from(sign(p, exp));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}
