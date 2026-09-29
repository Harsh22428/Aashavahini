import { makeReference, saveRow } from "@/lib/store";
import { notifyTeam } from "@/lib/notify";
import { needLabel, supportLabel, validateDonation } from "@/lib/donation";

/**
 * Records a donation intent. When Razorpay is connected, this is where the
 * order/subscription is created and its id returned to the client for checkout;
 * the status moves to "paid" only after signature verification (webhook).
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body._hp === "string" && body._hp !== "") {
    return Response.json({ reference: makeReference("DON") });
  }

  const { ok, errors, value } = validateDonation(body);
  if (!ok || !value) return Response.json({ error: "Please check the highlighted fields.", errors }, { status: 422 });

  const reference = makeReference("DON");
  try {
    await saveRow("donations", {
      reference,
      support: value.support,
      need: value.need ?? null,
      frequency: value.frequency,
      amount: value.amount,
      name: value.fullName,
      email: value.email,
      mobile: value.mobile,
      city_state: value.cityState ?? null,
      pan: value.pan ?? null,
      address: value.address ?? null,
      updates_consent: value.updates,
      status: "pending_payment",
    });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "We couldn't record your contribution. Please try again shortly." }, { status: 500 });
  }

  await notifyTeam(`New donation pledge — ${reference}`, {
    reference,
    program: supportLabel(value.support),
    need: needLabel(value.need) ?? "",
    frequency: value.frequency,
    amount: value.amount,
    name: value.fullName,
    email: value.email,
    mobile: value.mobile,
    city: value.cityState ?? "",
  });

  return Response.json({ reference, paymentEnabled: false });
}
