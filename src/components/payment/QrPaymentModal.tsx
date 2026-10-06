"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Clock, Copy, HeartHandshake, ImageUp, Loader2, Smartphone, X } from "lucide-react";
import { formatINR } from "@/lib/donation";
import type { QrDonorStatus, QrOrder } from "@/lib/payments/client";
import { buttonClass, cx } from "../ui";

const MAX_BYTES = 3 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp"];
const POLL_MS = 10_000;

const toLocalInput = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export function QrPaymentModal({
  order,
  onClose,
  onSubmitted,
  onDone,
}: {
  order: QrOrder;
  onClose: () => void;
  /** Proof accepted by the server. */
  onSubmitted: () => void;
  /** Donor closes the modal after submitting. */
  onDone: (status: QrDonorStatus | null) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [utr, setUtr] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [paidAt, setPaidAt] = useState(() => toLocalInput(new Date()));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<QrDonorStatus | null>(null);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const submitted = !!status?.submitted_at;
  const expiryMs = new Date(order.expiry_at).getTime();
  const expired = !submitted && now >= expiryMs;
  const secondsLeft = Math.max(0, Math.floor((expiryMs - now) / 1000));
  const utrValid = /^[A-Za-z0-9-]{6,50}$/.test(utr.trim());
  const hasProof = utrValid || file !== null;
  const amount = formatINR(order.amount);

  // Native modal dialog: focus trap, Escape to close and inert background for free.
  useEffect(() => {
    const d = dialogRef.current;
    d?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d?.close();
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (submitted) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [submitted]);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/payment/qr/${encodeURIComponent(order.reference)}`, {
        headers: { "x-payment-token": order.token },
        cache: "no-store",
      });
      if (res.ok) setStatus(await res.json());
    } catch {
      /* transient — keep polling */
    }
  }, [order.reference, order.token]);

  // Check status on open (a resumed payment may already be submitted), then poll while awaiting review.
  const awaitingReview = submitted && status?.payment_status === "pending";
  const settled = submitted && !awaitingReview;
  useEffect(() => {
    if (settled) return;
    const first = setTimeout(fetchStatus, 0);
    const poll = awaitingReview ? setInterval(fetchStatus, POLL_MS) : undefined;
    return () => {
      clearTimeout(first);
      clearInterval(poll);
    };
  }, [awaitingReview, settled, fetchStatus]);

  function pickFile(f: File | null) {
    setFileError(null);
    if (!f) return setFile(null);
    if (!TYPES.includes(f.type)) return setFileError("Please choose a PNG, JPG or WebP image.");
    if (f.size > MAX_BYTES) return setFileError("The screenshot must be 3 MB or smaller.");
    setFile(f);
  }

  async function copyUpi() {
    try {
      await navigator.clipboard.writeText(order.upi_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — the ID is visible to copy by hand */
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!hasProof || expired) return;
    setSubmitting(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("reference", order.reference);
      form.append("token", order.token);
      form.append("utr", utrValid ? utr.trim() : "");
      if (paidAt) form.append("paid_at", new Date(paidAt).toISOString());
      if (file) form.append("screenshot", file);
      const res = await fetch("/api/payment/qr/submit", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message ?? "Something went wrong. Please try again.");
        if (data.error === "qr_already_submitted") await fetchStatus();
        return;
      }
      setStatus(data.status);
      onSubmitted();
    } catch {
      setError("We couldn't reach the server. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const close = () => (submitted ? onDone(status) : onClose());

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="qr-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      className="m-0 mt-auto max-h-[100dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-white p-0 text-ink shadow-2xl backdrop:bg-navy-950/60 backdrop:backdrop-blur-sm sm:m-auto sm:max-h-[92dvh] sm:max-w-lg sm:rounded-3xl"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-white px-5 py-4 sm:px-6">
        <h2 id="qr-title" className="text-lg font-semibold">
          {submitted ? "Thank you" : "Complete payment with UPI"}
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="-mr-2 grid size-10 place-items-center rounded-full text-navy-900 hover:bg-surface"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="px-5 py-5 sm:px-6">
        {submitted && status ? (
          <SubmittedView status={status} amount={amount} onDone={() => onDone(status)} />
        ) : (
          <>
            <div className="text-center">
              <p className="text-sm text-muted">{order.supporting}</p>
              <p className="mt-1 font-display text-4xl font-bold text-navy-900">{amount}</p>
              <p className="mt-1 text-xs text-muted">Reference: {order.reference}</p>
            </div>

            {order.frequency === "monthly" && (
              <p className="mt-4 rounded-2xl bg-brand-50 p-3 text-sm text-navy-900">
                This is your first monthly contribution. Our team will contact you to set up the following months.
              </p>
            )}

            {expired ? (
              <div className="mt-6 flex gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-800" role="alert">
                <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="font-semibold">This payment request has expired.</p>
                  <p className="mt-1">
                    If you have already paid, please contact us with your transaction details. Otherwise, close this and
                    start a new donation.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Phones: open the UPI app directly. */}
                <a href={order.upi_uri} className={buttonClass("secondary", "mt-5 hidden w-full pointer-coarse:flex")}>
                  <Smartphone aria-hidden className="size-4" /> Pay {amount} with a UPI app
                </a>

                <div className="mt-5 flex flex-col items-center">
                  <p className="text-sm font-medium text-navy-900 pointer-coarse:hidden">
                    Scan with any UPI app (GPay, PhonePe, Paytm, BHIM)
                  </p>
                  <p className="hidden text-sm text-muted pointer-coarse:block">Or scan this QR from another phone</p>
                  {/* eslint-disable-next-line @next/next/no-img-element -- data URL / external QR */}
                  <img
                    src={order.qr_image}
                    alt={`UPI QR code to pay ${amount} to ${order.upi_id}`}
                    width={220}
                    height={220}
                    className="mt-3 size-52 rounded-2xl border border-line p-2 sm:size-56"
                  />
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted">UPI ID</p>
                    <p className="truncate font-medium text-navy-900">{order.upi_id}</p>
                  </div>
                  <button
                    type="button"
                    onClick={copyUpi}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-3 py-2 text-sm font-medium text-navy-800 hover:border-navy-800"
                  >
                    {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>

                <ol className="mt-5 list-decimal space-y-1.5 pl-5 text-sm text-muted">
                  <li>
                    Pay exactly <strong className="text-navy-900">{amount}</strong>
                    {order.amount_in_qr ? " (the amount is filled in for you)" : " — enter this amount in your UPI app"}
                    .
                  </li>
                  <li>Then give us the UTR / transaction ID, or upload a screenshot of the payment.</li>
                  <li>We verify it against our bank statement and email you a confirmation.</li>
                </ol>

                <form onSubmit={submit} noValidate className="mt-6 space-y-4 border-t border-line pt-5">
                  <div>
                    <label htmlFor="qr-utr" className="mb-1.5 block text-sm font-medium text-navy-900">
                      UTR / Transaction ID
                    </label>
                    <input
                      id="qr-utr"
                      value={utr}
                      onChange={(e) => setUtr(e.target.value)}
                      inputMode="text"
                      autoComplete="off"
                      maxLength={50}
                      placeholder="e.g. 412345678901"
                      aria-describedby="qr-utr-hint"
                      className="w-full rounded-xl border border-line px-4 py-3 text-base focus:border-brand-500 focus:ring-4 focus:ring-brand-50 focus:outline-none"
                    />
                    <p id="qr-utr-hint" className="mt-1 text-xs text-muted">
                      {utr && !utrValid
                        ? "Use 6–50 letters or numbers."
                        : "Usually a 12-digit number shown in your UPI app after paying."}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-medium tracking-wider text-muted uppercase">
                    <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
                  </div>

                  <div>
                    <label
                      className={cx(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed px-4 py-4 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500",
                        file ? "border-sun-500 bg-sun-50" : "border-line hover:border-navy-800/40",
                      )}
                    >
                      <ImageUp aria-hidden className="size-5 shrink-0 text-sun-600" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-navy-900">
                          {file ? file.name : "Upload payment screenshot"}
                        </span>
                        <span className="text-xs text-muted">PNG, JPG or WebP · max 3 MB</span>
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                      />
                    </label>
                    {file && (
                      <button
                        type="button"
                        onClick={() => pickFile(null)}
                        className="mt-1 text-xs text-navy-800 underline"
                      >
                        Remove screenshot
                      </button>
                    )}
                    {fileError && <p className="mt-1 text-sm text-red-600">{fileError}</p>}
                  </div>

                  <div>
                    <label htmlFor="qr-paid-at" className="mb-1.5 block text-sm font-medium text-navy-900">
                      Payment date &amp; time
                    </label>
                    <input
                      id="qr-paid-at"
                      type="datetime-local"
                      value={paidAt}
                      max={toLocalInput(new Date(now + 60_000))}
                      onChange={(e) => setPaidAt(e.target.value)}
                      className="w-full rounded-xl border border-line px-4 py-3 text-base focus:border-brand-500 focus:ring-4 focus:ring-brand-50 focus:outline-none"
                    />
                  </div>

                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    <Clock aria-hidden className="size-3.5" />
                    Please submit within {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}{" "}
                    minutes
                  </p>

                  {error && (
                    <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                      {error}
                    </p>
                  )}
                  {!hasProof && <p className="text-sm text-muted">Enter the UTR or upload a screenshot to continue.</p>}

                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button type="button" onClick={onClose} className={buttonClass("ghost", "sm:px-4!")}>
                      Pay later
                    </button>
                    <button type="submit" disabled={!hasProof || submitting} className={buttonClass("primary")}>
                      {submitting && <Loader2 aria-hidden className="size-4 animate-spin" />}
                      I&apos;ve paid — submit details
                    </button>
                  </div>
                </form>
              </>
            )}
          </>
        )}
      </div>
    </dialog>
  );
}

function SubmittedView({ status, amount, onDone }: { status: QrDonorStatus; amount: string; onDone: () => void }) {
  const verified = status.payment_status === "success";
  const rejected = !!status.rejected_at;
  return (
    <div className="text-center" aria-live="polite">
      {rejected ? (
        <AlertTriangle aria-hidden className="mx-auto size-12 text-red-500" />
      ) : (
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-sun-500 text-white">
          <HeartHandshake aria-hidden className="size-7" />
        </span>
      )}
      <p className="mt-3 font-display text-xl font-semibold text-navy-900">
        {rejected ? "We couldn't confirm this payment" : "Thank you for your donation!"}
      </p>
      <dl className="mx-auto mt-5 max-w-sm divide-y divide-line rounded-2xl bg-surface text-left text-sm">
        <Row k="Amount" v={amount} />
        <Row k="Reference" v={status.reference} />
        {status.utr_submitted && <Row k="UTR" v={status.utr_submitted} />}
      </dl>
      {rejected ? (
        <p className="mt-4 rounded-2xl bg-red-50 p-4 text-left text-sm text-red-800" role="alert">
          Reason: {status.rejection_reason}. If you have already paid, please contact us with your transaction details.
        </p>
      ) : (
        <p className="mt-4 text-sm text-muted">
          Your support helps us turn compassion into meaningful action.
          {verified ? " Your donation is confirmed." : " We'll email you a confirmation."}
        </p>
      )}
      <button type="button" onClick={onDone} className={buttonClass("primary", "mt-6 w-full sm:w-auto")}>
        Done
      </button>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 px-4 py-2.5">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right font-medium break-all text-navy-900">{v}</dd>
    </div>
  );
}
