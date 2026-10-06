import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Donors don't log in, so each payment gets a random access token held only by the
 * donor's browser. The database stores its SHA-256 hash; every donor endpoint
 * requires the token, so nobody can read or submit someone else's payment.
 */
export function newAccessToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashToken(token) };
}

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export function tokenMatches(token: unknown, storedHash: string | null) {
  if (typeof token !== "string" || !token || !storedHash) return false;
  const a = Buffer.from(hashToken(token), "hex");
  const b = Buffer.from(storedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
