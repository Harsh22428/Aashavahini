import "server-only";
import { needLabel, supportLabel } from "@/lib/donation";
import type { ActivationRow, PaymentsDb, QrPayment } from "./types";

export type AdminQrRow = {
  id: number;
  reference: string;
  name: string;
  email: string;
  mobile: string;
  supporting: string;
  frequency: string;
  amount: number;
  payment_status: string;
  utr: string | null;
  screenshot_url: string | null;
  paid_at: string | null;
  submitted_at: string | null;
  expiry_at: string;
  verified_at: string | null;
  verified_by: string | null;
  rejected_at: string | null;
  rejection_reason: string | null;
  admin_notes: string | null;
  activation: { status: ActivationRow["status"]; last_error: string | null; attempt_count: number } | null;
};

export async function toAdminRows(db: PaymentsDb, rows: QrPayment[]): Promise<AdminQrRow[]> {
  const activations = await db.getActivations(rows.map((r) => r.donation.id));
  const byId = new Map(activations.map((a) => [a.payment_id, a]));
  return Promise.all(
    rows.map(async ({ donation: d, qr }) => {
      const a = byId.get(d.id);
      return {
        id: d.id,
        reference: d.reference,
        name: d.name,
        email: d.email,
        mobile: d.mobile,
        supporting: needLabel(d.need ?? undefined) ?? supportLabel(d.support),
        frequency: d.frequency,
        amount: d.amount,
        payment_status: d.status,
        utr: qr.utr_submitted,
        screenshot_url: await db.screenshotUrl(qr.screenshot_path),
        paid_at: qr.paid_at,
        submitted_at: qr.submitted_at,
        expiry_at: qr.expiry_at,
        verified_at: qr.verified_at,
        verified_by: qr.verified_by,
        rejected_at: qr.rejected_at,
        rejection_reason: qr.rejection_reason,
        admin_notes: qr.admin_notes,
        activation: a ? { status: a.status, last_error: a.last_error, attempt_count: a.attempt_count } : null,
      };
    }),
  );
}

/** Parses a positive integer id from a route param. */
export function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}
