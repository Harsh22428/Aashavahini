import "server-only";
import { formatINR, needLabel, supportLabel } from "@/lib/donation";
import { donorEmailHtml, emailConfigured, escape, sendEmail } from "@/lib/notify";
import type { DonationRow, PaymentsDb } from "./types";

export type ActivationResult = { status: "success" | "skipped"; note?: string } | { status: "failed"; error: string };

/**
 * Runs fulfillment at most once per payment. A `payment_activations` row tracks
 * attempts; a failure stores the error so an admin can retry from the dashboard.
 */
export async function activateAfterPayment(db: PaymentsDb, donation: DonationRow): Promise<ActivationResult> {
  const existing = await db.getActivation(donation.id);
  if (existing?.status === "success") return { status: "skipped" };

  const now = new Date().toISOString();
  await db.saveActivation({
    payment_id: donation.id,
    status: "pending",
    attempt_count: (existing?.attempt_count ?? 0) + 1,
    last_attempt_at: now,
  });

  try {
    const note = await fulfillDonation(donation);
    await db.saveActivation({ payment_id: donation.id, status: "success", succeeded_at: now, last_error: null });
    return { status: "success", note };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    await db.saveActivation({ payment_id: donation.id, status: "failed", last_error: error });
    return { status: "failed", error };
  }
}

/**
 * Project-specific fulfillment. A donation unlocks nothing; once the payment is
 * verified the donor gets a confirmation. Safe to re-run: it only sends an email.
 */
async function fulfillDonation(d: DonationRow) {
  if (!emailConfigured()) return "Confirmation email skipped (email not configured).";
  const supported = needLabel(d.need ?? undefined) ?? supportLabel(d.support);
  await sendEmail({
    to: d.email,
    subject: `Your donation to Aashavahini Foundation is confirmed (${d.reference})`,
    html: donorEmailHtml("Thank you — your donation is confirmed", [
      `Dear ${escape(d.name)},`,
      `We have received and verified your UPI payment of <strong>${formatINR(d.amount)}</strong> towards <strong>${escape(supported)}</strong>.`,
      `Reference ID: <strong>${escape(d.reference)}</strong>`,
      d.pan
        ? "A receipt will be shared with you separately, where applicable."
        : "If you need a receipt for tax purposes, reply to this email with your PAN, where applicable.",
      "Your support helps us turn compassion into meaningful action.",
    ]),
  });
  return "Confirmation email sent.";
}

/** Tells the donor why their payment could not be verified. Best effort. */
export async function notifyRejected(d: DonationRow, reason: string) {
  if (!emailConfigured()) return;
  try {
    await sendEmail({
      to: d.email,
      subject: `We couldn't verify your payment (${d.reference})`,
      html: donorEmailHtml("We couldn't verify your payment", [
        `Dear ${escape(d.name)},`,
        `We were unable to verify your UPI payment of <strong>${formatINR(d.amount)}</strong> (reference ${escape(d.reference)}).`,
        `Reason: <strong>${escape(reason)}</strong>`,
        "If you have already paid, please reply to this email with your transaction details and we'll sort it out. You can also make a fresh contribution on our website.",
      ]),
    });
  } catch (e) {
    console.error("rejection email failed", e);
  }
}
