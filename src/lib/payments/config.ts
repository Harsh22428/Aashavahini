import "server-only";

export class PaymentConfigError extends Error {}

/** Business/merchant UPI ID. A personal VPA can be blocked by UPI apps for amount-prefilled requests. */
export function qrUpiId() {
  const id = process.env.QR_UPI_ID?.trim();
  if (!id) throw new PaymentConfigError("qr_upi_not_configured");
  return id;
}

export const qrPayeeName = () => process.env.QR_PAYEE_NAME?.trim() || "Aashavahini Foundation";

export function qrExpiryMinutes() {
  const n = Number(process.env.QR_EXPIRY_MINUTES);
  return Number.isFinite(n) && n > 0 ? n : 30;
}

/** Optional: a static QR image. When unset, a QR with the exact amount is generated from the UPI link. */
export const qrImageUrl = () => process.env.QR_IMAGE_URL?.trim() || null;

export const paymentScreenshotsBucket = () =>
  process.env.SUPABASE_STORAGE_BUCKET_PAYMENT_SCREEN?.trim() || "payment-screenshots";

export function buildUpiUri(upiId: string, amount: number, note: string) {
  const params = new URLSearchParams({
    pa: upiId,
    pn: qrPayeeName(),
    am: amount.toFixed(2),
    cu: "INR",
    tn: note.slice(0, 80),
  });
  return `upi://pay?${params}`;
}
