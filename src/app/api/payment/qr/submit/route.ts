import { formatINR } from "@/lib/donation";
import { notifyTeam } from "@/lib/notify";
import { paymentsDb } from "@/lib/payments/db";
import { donorStatus, MAX_SCREENSHOT_BYTES, sniffImage, UTR_PATTERN } from "@/lib/payments/proof";
import { tokenMatches } from "@/lib/payments/token";

const err = (error: string, status: number, message: string) => Response.json({ error, message }, { status });

/** Donor submits proof of payment: a UTR, a screenshot, or both (multipart form). */
export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return err("invalid_request", 400, "Invalid request.");
  }

  const reference = String(form.get("reference") ?? "");
  const db = paymentsDb();
  const payment = reference ? await db.getByReference(reference) : null;
  if (!payment || !tokenMatches(form.get("token"), payment.donation.access_token_hash)) {
    return err("payment_not_found", 404, "We couldn't find this payment.");
  }
  const { donation, qr } = payment;
  if (qr.submitted_at) return err("qr_already_submitted", 400, "Payment details were already submitted.");
  if (new Date(qr.expiry_at) <= new Date())
    return err("qr_expired", 400, "This payment request has expired. Please start a new donation.");

  const utrRaw = String(form.get("utr") ?? "").trim();
  if (utrRaw && !UTR_PATTERN.test(utrRaw))
    return err("invalid_utr", 400, "The UTR / transaction ID should be 6–50 letters or numbers.");
  const utr = utrRaw || null;

  const file = form.get("screenshot");
  const hasFile = file instanceof File && file.size > 0;
  if (!utr && !hasFile)
    return err("qr_proof_required", 400, "Please enter the UTR / transaction ID or upload a payment screenshot.");

  let paidAt: string | null = null;
  const paidAtRaw = String(form.get("paid_at") ?? "");
  if (paidAtRaw) {
    const d = new Date(paidAtRaw);
    if (Number.isNaN(d.getTime()) || d.getTime() > Date.now() + 10 * 60_000)
      return err("invalid_paid_at", 400, "Please check the payment date and time.");
    paidAt = d.toISOString();
  }

  let screenshotPath: string | null = null;
  if (hasFile) {
    if (file.size > MAX_SCREENSHOT_BYTES)
      return err("screenshot_too_large", 400, "The screenshot must be 3 MB or smaller.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = sniffImage(bytes);
    if (!kind) return err("screenshot_invalid_type", 400, "Please upload a PNG, JPG or WebP image.");
    screenshotPath = `${donation.id}/${Date.now()}.${kind.ext}`;
    try {
      await db.uploadScreenshot(screenshotPath, bytes, kind.mime);
    } catch (e) {
      console.error(e);
      return err("screenshot_upload_failed", 500, "We couldn't upload the screenshot. Please try again.");
    }
  }

  const result = await db.submitProof(donation.id, { utr, screenshot_path: screenshotPath, paid_at: paidAt });
  if (result !== "ok") {
    if (screenshotPath) await db.deleteScreenshot(screenshotPath).catch(() => {});
    if (result === "utr_in_use")
      return err("utr_in_use", 409, "This UTR has already been submitted for another payment. Please check it.");
    if (result === "already_submitted")
      return err("qr_already_submitted", 400, "Payment details were already submitted.");
    if (result === "expired")
      return err("qr_expired", 400, "This payment request has expired. Please start a new donation.");
    return err("payment_not_found", 404, "We couldn't find this payment.");
  }

  await notifyTeam(`UPI payment to verify — ${donation.reference}`, {
    reference: donation.reference,
    amount: formatINR(donation.amount),
    donor: `${donation.name} (${donation.email}, ${donation.mobile})`,
    utr: utr ?? "Screenshot only",
    screenshot: screenshotPath ? "Yes" : "No",
    "verify at": "/admin/qr-payments",
  });

  const updated = await db.getById(donation.id);
  return Response.json({ ok: true, status: updated ? donorStatus(updated) : null });
}
