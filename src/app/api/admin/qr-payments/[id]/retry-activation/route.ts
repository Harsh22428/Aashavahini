import { ADMIN_ACTOR, adminGuard } from "@/lib/admin-auth";
import { parseId } from "@/lib/payments/admin-view";
import { paymentsDb } from "@/lib/payments/db";
import { activateAfterPayment } from "@/lib/payments/fulfill";

/** Re-runs fulfillment for a verified payment whose activation failed (e.g. email bounced). */
export async function POST(request: Request, ctx: RouteContext<"/api/admin/qr-payments/[id]/retry-activation">) {
  const denied = await adminGuard(request, { mutation: true });
  if (denied) return denied;

  const id = parseId((await ctx.params).id);
  if (!id) return Response.json({ error: "invalid_id" }, { status: 400 });

  const db = paymentsDb();
  const payment = await db.getById(id);
  if (!payment) return Response.json({ error: "payment_not_found" }, { status: 404 });
  if (!payment.qr.verified_at) return Response.json({ error: "qr_not_verified" }, { status: 400 });

  const activation = await activateAfterPayment(db, payment.donation);
  await db.audit({ actor: ADMIN_ACTOR, action: "retry_activation", payment_id: id, details: { activation } });
  return Response.json({ ok: true, activation });
}
