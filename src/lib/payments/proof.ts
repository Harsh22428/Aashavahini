import "server-only";
import type { QrPayment } from "./types";

export const MAX_SCREENSHOT_BYTES = 3 * 1024 * 1024;
export const UTR_PATTERN = /^[A-Za-z0-9-]{6,50}$/;

/** Detects the real image type from magic bytes; the browser-supplied type is not trusted. */
export function sniffImage(b: Uint8Array): { mime: string; ext: string } | null {
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47)
    return { mime: "image/png", ext: "png" };
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  if (b.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { mime: "image/webp", ext: "webp" };
  return null;
}

export type DonorStatus = {
  reference: string;
  amount: number;
  payment_status: "pending" | "success" | "failed";
  expiry_at: string;
  submitted_at: string | null;
  utr_submitted: string | null;
  screenshot_received: boolean;
  rejected_at: string | null;
  rejection_reason: string | null;
};

/** What a donor may see about their own payment (no screenshot URL, no admin notes). */
export function donorStatus({ donation, qr }: QrPayment): DonorStatus {
  return {
    reference: donation.reference,
    amount: donation.amount,
    payment_status: donation.status,
    expiry_at: qr.expiry_at,
    submitted_at: qr.submitted_at,
    utr_submitted: qr.utr_submitted,
    screenshot_received: !!qr.screenshot_path,
    rejected_at: qr.rejected_at,
    rejection_reason: qr.rejection_reason,
  };
}
