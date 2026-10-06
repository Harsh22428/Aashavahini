import { ADMIN_ACTOR, adminGuard } from "@/lib/admin-auth";
import { parseId } from "@/lib/payments/admin-view";
import { paymentsDb } from "@/lib/payments/db";
import { notifyRejected } from "@/lib/payments/fulfill";

export async function POST(request: Request, ctx: RouteContext<"/api/admin/qr-payments/[id]/reject">) {
  const denied = await adminGuard(request, { mutation: true });
  if (denied) return denied;

  const id = parseId((await ctx.params).id);
  if (!id) return Response.json({ error: "invalid_id" }, { status: 400 });
  const body = await request.json().catch(() => ({}));
  const reason = typeof body.rejection_reason === "string" ? body.rejection_reason.trim() : "";
  if (!reason || reason.length > 500) {
    return Response.json({ error: "rejection_reason_required" }, { status: 400 });
  }

  const db = paymentsDb();
  const payment = await db.getById(id);
  if (!payment) return Response.json({ error: "payment_not_found" }, { status: 404 });
  if (payment.qr.verified_at) return Response.json({ error: "qr_already_verified" }, { status: 400 });
  if (payment.qr.rejected_at) return Response.json({ error: "qr_already_rejected" }, { status: 400 });

  if (!(await db.markRejected(id, reason))) {
    return Response.json({ error: "qr_state_changed" }, { status: 409 });
  }

  await notifyRejected(payment.donation, reason);
  await db.audit({
    actor: ADMIN_ACTOR,
    action: "reject_qr_payment",
    payment_id: id,
    details: { reason, utr: payment.qr.utr_submitted, amount: payment.donation.amount },
  });
  return Response.json({ ok: true });
}
