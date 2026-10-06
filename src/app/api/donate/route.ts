import QRCode from "qrcode";
import { makeReference } from "@/lib/store";
import { needAmount, needLabel, supportLabel, validateDonation } from "@/lib/donation";
import { buildUpiUri, PaymentConfigError, qrExpiryMinutes, qrImageUrl, qrUpiId } from "@/lib/payments/config";
import { paymentsDb } from "@/lib/payments/db";
import { newAccessToken } from "@/lib/payments/token";

/**
 * Creates a donation and a manual UPI QR payment for it.
 * The amount stored here is the only amount used from now on; later steps never
 * accept an amount from the browser. A real gateway (Razorpay) can be added by
 * branching on `gateway` here.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body._hp === "string" && body._hp !== "") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Sponsor-a-Need items with a fixed price: the server decides the amount.
  const fixed = needAmount(typeof body.need === "string" ? body.need : undefined);
  if (fixed) body.amount = fixed;

  const { ok, errors, value } = validateDonation(body);
  if (!ok || !value) return Response.json({ error: "Please check the highlighted fields.", errors }, { status: 422 });

  let upiId: string;
  try {
    upiId = qrUpiId();
  } catch (e) {
    if (e instanceof PaymentConfigError) {
      console.error("UPI payments not configured: set QR_UPI_ID");
      return Response.json(
        { error: "Online payments are temporarily unavailable. Please try again later or contact us." },
        { status: 503 },
      );
    }
    throw e;
  }

  const reference = makeReference("DON");
  const { token, hash } = newAccessToken();
  const expiryAt = new Date(Date.now() + qrExpiryMinutes() * 60_000).toISOString();

  try {
    const { donation } = await paymentsDb().createQrDonation(
      {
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
        status: "pending",
        gateway: "qr_code",
        access_token_hash: hash,
      },
      { upi_id: upiId, expiry_at: expiryAt },
    );

    const upiUri = buildUpiUri(upiId, donation.amount, `Donation ${reference}`);
    const qrImage =
      qrImageUrl() ??
      (await QRCode.toDataURL(upiUri, { margin: 1, width: 360, color: { dark: "#082a66", light: "#ffffff" } }));

    return Response.json({
      reference,
      token,
      gateway: "qr_code",
      amount: donation.amount,
      frequency: donation.frequency,
      supporting: needLabel(donation.need ?? undefined) ?? supportLabel(donation.support),
      upi_id: upiId,
      upi_uri: upiUri,
      qr_image: qrImage,
      amount_in_qr: !qrImageUrl(),
      expiry_at: expiryAt,
    });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "We couldn't start your payment. Please try again shortly." }, { status: 500 });
  }
}
