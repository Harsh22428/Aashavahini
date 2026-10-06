import { paymentsDb } from "@/lib/payments/db";
import { donorStatus } from "@/lib/payments/proof";
import { tokenMatches } from "@/lib/payments/token";

/** Donor polls this to see whether their payment was verified or rejected. */
export async function GET(request: Request, ctx: RouteContext<"/api/payment/qr/[reference]">) {
  const { reference } = await ctx.params;
  const token = request.headers.get("x-payment-token");

  const payment = await paymentsDb().getByReference(reference);
  // Same 404 for "doesn't exist" and "wrong token", so references can't be probed.
  if (!payment || !tokenMatches(token, payment.donation.access_token_hash)) {
    return Response.json({ error: "payment_not_found" }, { status: 404 });
  }
  return Response.json(donorStatus(payment), { headers: { "Cache-Control": "no-store" } });
}
