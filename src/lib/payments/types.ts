export type DonationStatus = "pending" | "success" | "failed";
export type Gateway = "qr_code" | "razorpay";

export type DonationRow = {
  id: number;
  reference: string;
  support: string;
  need: string | null;
  frequency: "one-time" | "monthly";
  amount: number;
  name: string;
  email: string;
  mobile: string;
  city_state: string | null;
  pan: string | null;
  address: string | null;
  updates_consent: boolean;
  status: DonationStatus;
  gateway: Gateway;
  access_token_hash: string | null;
  created_at: string;
};

export type NewDonation = Omit<DonationRow, "id" | "created_at">;

export type QrRow = {
  id: number;
  payment_id: number;
  upi_id: string;
  expiry_at: string;
  utr_submitted: string | null;
  screenshot_path: string | null;
  submitted_at: string | null;
  paid_at: string | null;
  verified_by: string | null;
  verified_at: string | null;
  rejected_at: string | null;
  rejection_reason: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type ActivationRow = {
  payment_id: number;
  status: "pending" | "success" | "failed";
  attempt_count: number;
  last_error: string | null;
  first_attempt_at: string;
  last_attempt_at: string;
  succeeded_at: string | null;
};

export type QrPayment = { donation: DonationRow; qr: QrRow };
export type QrListStatus = "pending" | "verified" | "rejected";
export type SubmitResult = "ok" | "not_found" | "already_submitted" | "expired" | "utr_in_use";

export interface PaymentsDb {
  createQrDonation(donation: NewDonation, qr: { upi_id: string; expiry_at: string }): Promise<QrPayment>;
  getById(id: number): Promise<QrPayment | null>;
  getByReference(reference: string): Promise<QrPayment | null>;
  /** Atomic: only succeeds if not yet submitted and not expired. */
  submitProof(
    paymentId: number,
    proof: { utr: string | null; screenshot_path: string | null; paid_at: string | null },
  ): Promise<SubmitResult>;
  list(status: QrListStatus, limit: number, offset: number): Promise<{ rows: QrPayment[]; count: number }>;
  utrVerifiedElsewhere(utr: string, paymentId: number): Promise<boolean>;
  /** Atomic: only succeeds if submitted and not yet verified/rejected. */
  markVerified(paymentId: number, by: string, notes: string | null): Promise<boolean>;
  markRejected(paymentId: number, reason: string): Promise<boolean>;
  getActivation(paymentId: number): Promise<ActivationRow | null>;
  getActivations(paymentIds: number[]): Promise<ActivationRow[]>;
  saveActivation(row: Partial<ActivationRow> & { payment_id: number }): Promise<void>;
  audit(entry: { actor: string; action: string; payment_id: number; details?: unknown }): Promise<void>;
  uploadScreenshot(path: string, bytes: Uint8Array, contentType: string): Promise<void>;
  deleteScreenshot(path: string): Promise<void>;
  /** Short-lived URL for admins. Screenshots are never public. */
  screenshotUrl(path: string | null): Promise<string | null>;
}
