import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Single shared admin login: ADMIN_PASSWORD, with sessions in an HMAC-signed,
 * httpOnly cookie. There are no user accounts on this site.
 */
export const ADMIN_COOKIE = "asv_admin";
const SESSION_HOURS = 12;
export const ADMIN_ACTOR = "admin";

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("ADMIN_SESSION_SECRET must be set (at least 32 characters).");
  return s;
}

export const adminConfigured = () =>
  !!process.env.ADMIN_PASSWORD && (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= 32;

const sign = (exp: number) => createHmac("sha256", secret()).update(`admin.${exp}`).digest("base64url");

function safeEqual(a: string, b: string) {
  // Hash first so lengths always match and nothing leaks through timing.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function passwordMatches(input: unknown) {
  const expected = process.env.ADMIN_PASSWORD;
  return typeof input === "string" && !!expected && safeEqual(input, expected);
}

export function newSessionCookie() {
  const exp = Date.now() + SESSION_HOURS * 3600_000;
  return {
    name: ADMIN_COOKIE,
    value: `${exp}.${sign(exp)}`,
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
      maxAge: SESSION_HOURS * 3600,
    },
  };
}

export async function isAdmin() {
  // Read the cookie first: it marks the page as per-request (dynamic) even when admin isn't configured.
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!adminConfigured()) return false;
  if (!value) return false;
  const [expStr, sig] = value.split(".");
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now() || !sig) return false;
  return safeEqual(sig, sign(exp));
}

/** Same-origin check for state-changing admin requests (defence in depth on top of SameSite). */
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Returns an error Response when the caller is not an authenticated admin. */
export async function adminGuard(request: Request, { mutation = false } = {}) {
  if (mutation && !sameOrigin(request)) return Response.json({ error: "bad_origin" }, { status: 403 });
  if (!(await isAdmin())) return Response.json({ error: "unauthorized" }, { status: 401 });
  return null;
}
