import { adminGuard } from "@/lib/admin-auth";
import { toAdminRows } from "@/lib/payments/admin-view";
import { paymentsDb } from "@/lib/payments/db";
import type { QrListStatus } from "@/lib/payments/types";

const STATUSES: QrListStatus[] = ["pending", "verified", "rejected"];

export async function GET(request: Request) {
  const denied = await adminGuard(request);
  if (denied) return denied;

  const url = new URL(request.url);
  const status = (url.searchParams.get("status") ?? "pending") as QrListStatus;
  if (!STATUSES.includes(status)) return Response.json({ error: "invalid_status" }, { status: 400 });
  const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit")) || 50));
  const offset = Math.max(0, Number(url.searchParams.get("offset")) || 0);

  const db = paymentsDb();
  const { rows, count } = await db.list(status, limit, offset);
  return Response.json(
    { rows: await toAdminRows(db, rows), count, limit, offset },
    { headers: { "Cache-Control": "no-store" } },
  );
}
