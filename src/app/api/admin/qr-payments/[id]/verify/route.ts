import { ADMIN_ACTOR, adminGuard } from "@/lib/admin-auth";
import { parseId } from "@/lib/payments/admin-view";
import { paymentsDb } from "@/lib/payments/db";
import { activateAfterPayment } from "@/lib/payments/fulfill";

export async function POST(request: Request, ctx: RouteContext<"/api/admin/qr-payments/[id]/verify">) {
  const denied = await adminGuard(request, { mutation: true });
  if (denied) return denied;

  const id = parseId((await ctx.params).id);
  if (!id) return Response.json({ error: "invalid_id" }, { status: 400 });
  const body = await request.json().catch(() => ({}));
  const notes = typeof body.admin_notes === "string" ? body.admin_notes.trim().slice(0, 1000) || null : null;

  const db = paymentsDb();
  const payment = await db.getById(id);
  if (!payment) return Response.json({ error: "payment_not_found" }, { status: 404 });
  const { qr } = payment;
  if (!qr.submitted_at) return Response.json({ error: "qr_not_submitted" }, { status: 400 });
  if (qr.verified_at) return Response.json({ error: "qr_already_verified" }, { status: 400 });
  if (qr.rejected_at) return Response.json({ error: "qr_already_rejected" }, { status: 400 });
  // Expiry is the donor's deadline to submit proof; it is deliberately not checked here.

  // The same UTR must not back another verified payment (skipped for screenshot-only proof).
  if (qr.utr_submitted && (await db.utrVerifiedElsewhere(qr.utr_submitted, id))) {
    return Response.json({ error: "utr_already_verified" }, { status: 409 });
  }

  // Conditional update: if two admins click at once, only one wins.
  if (!(await db.markVerified(id, ADMIN_ACTOR, notes))) {
    return Response.json({ error: "qr_state_changed" }, { status: 409 });
  }

  const updated = (await db.getById(id))!;
  const activation = await activateAfterPayment(db, updated.donation);
  await db.audit({
    actor: ADMIN_ACTOR,
    action: "verify_qr_payment",
    payment_id: id,
    details: { utr: qr.utr_submitted, amount: updated.donation.amount, notes, activation },
  });
  return Response.json({ ok: true, activation });
}
