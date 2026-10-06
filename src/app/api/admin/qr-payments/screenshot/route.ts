import { readFile } from "node:fs/promises";
import path from "node:path";
import { adminGuard } from "@/lib/admin-auth";
import { LOCAL_UPLOADS } from "@/lib/payments/db-local";
import { usingLocalDb } from "@/lib/payments/db";
import { verifyLocalScreenshot } from "@/lib/payments/local-sign";

/** Development only: serves locally stored screenshots. Production uses Supabase signed URLs. */
export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production" || !usingLocalDb()) return new Response("Not found", { status: 404 });
  const denied = await adminGuard(request);
  if (denied) return denied;

  const url = new URL(request.url);
  const p = url.searchParams.get("path") ?? "";
  if (!verifyLocalScreenshot(p, Number(url.searchParams.get("exp")), url.searchParams.get("sig") ?? "")) {
    return new Response("Link expired", { status: 403 });
  }
  const file = path.resolve(LOCAL_UPLOADS, p);
  if (!file.startsWith(path.resolve(LOCAL_UPLOADS) + path.sep)) return new Response("Not found", { status: 404 });

  try {
    const bytes = await readFile(file);
    const ext = path.extname(file).slice(1);
    const type = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
    return new Response(bytes, { headers: { "Content-Type": type, "Cache-Control": "private, no-store" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
