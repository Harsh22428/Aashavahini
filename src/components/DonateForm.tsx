"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Loader2, Lock, RotateCcw } from "lucide-react";
import { supportOptions } from "@/content/programs";
import {
  formatINR,
  MIN_AMOUNT,
  needLabel,
  presetAmounts,
  supportLabel,
  validateDonation,
  type DonationInput,
} from "@/lib/donation";
import { pendingOrder, type QrDonorStatus, type QrOrder } from "@/lib/payments/client";
import { QrPaymentModal } from "./payment/QrPaymentModal";
import { buttonClass, cx } from "./ui";

type Errors = Partial<Record<keyof DonationInput, string>>;

export function DonateForm({ initialProgram, initialNeed }: { initialProgram?: string; initialNeed?: string }) {
  const router = useRouter();
  const validProgram = supportOptions.some((o) => o.value === initialProgram) ? initialProgram! : "most-needed";
  const [support, setSupport] = useState(validProgram);
  const [need, setNeed] = useState(needLabel(initialNeed) ? initialNeed : undefined);
  const [frequency, setFrequency] = useState<"one-time" | "monthly">("one-time");
  const [preset, setPreset] = useState<number | "custom">(1000);
  const [custom, setCustom] = useState("");
  const [d, setD] = useState({ fullName: "", email: "", mobile: "", cityState: "", pan: "", address: "" });
  const [updates, setUpdates] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const amount = preset === "custom" ? Number(custom || 0) : preset;

  // UPI payment in progress, and any unfinished one saved from an earlier visit.
  const [order, setOrder] = useState<QrOrder | null>(null);
  const savedRaw = useSyncExternalStore(pendingOrder.subscribe, pendingOrder.snapshot, () => null);
  const saved = useMemo(() => (savedRaw ? (JSON.parse(savedRaw) as QrOrder) : null), [savedRaw]);

  function finish(o: QrOrder, status: QrDonorStatus | null) {
    setOrder(null);
    pendingOrder.clear();
    const q = new URLSearchParams({
      ref: o.reference,
      amount: String(o.amount),
      supporting: o.supporting,
      frequency: o.frequency,
      status: status?.payment_status === "success" ? "verified" : "submitted",
    });
    router.push(`/donate/thank-you?${q}`);
  }

  // Phone sticky bar: show only while the summary card is still below the screen.
  const summaryRef = useRef<HTMLElement>(null);
  const [summaryBelow, setSummaryBelow] = useState(true);
  useEffect(() => {
    const el = summaryRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSummaryBelow(!e.isIntersecting && e.boundingClientRect.top > 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    const payload = { support, need, frequency, amount, ...d, updates };
    const v = validateDonation(payload);
    if (!v.ok) {
      setErrors(v.errors);
      const first = Object.keys(v.errors)[0];
      document
        .querySelector<HTMLElement>(`[data-field="${first}"]`)
        ?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setServerError(data.error ?? "Something went wrong. Please try again.");
        setSending(false);
        return;
      }
      // Manual UPI QR flow. A real gateway (Razorpay) would branch on data.gateway here.
      const o = data as QrOrder;
      pendingOrder.save(o);
      setOrder(o);
    } catch {
      setServerError("We couldn't reach the server. Please check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  const field = (key: keyof typeof d) => ({
    value: d[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setD((s) => ({ ...s, [key]: e.target.value }));
      setErrors((er) => ({ ...er, [key]: undefined }));
    },
  });

  return (
    <>
      <form
        onSubmit={submit}
        noValidate
        className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-8"
      >
        <div className="min-w-0 space-y-4 sm:space-y-6">
          {saved && !order && (
            <div className="flex flex-col gap-3 rounded-3xl border border-sun-400/60 bg-sun-50 p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-navy-900">
                You have an unfinished UPI payment of <strong>{formatINR(saved.amount)}</strong> ({saved.reference}).
                Already paid? Continue to submit your transaction details.
              </p>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => setOrder(saved)}
                  className={buttonClass("secondary", "px-4 py-2 text-sm")}
                >
                  <RotateCcw aria-hidden className="size-4" /> Continue
                </button>
                <button type="button" onClick={pendingOrder.clear} className={buttonClass("ghost", "px-2! text-sm")}>
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Step 1 */}
          <Step n={1} title="Choose where your contribution goes">
            {need && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-sun-50 px-4 py-3 text-sm">
                <span>
                  Sponsoring: <strong className="text-navy-900">{needLabel(need)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setNeed(undefined)}
                  className="font-medium text-navy-800 underline"
                >
                  Remove
                </button>
              </div>
            )}
            <div
              data-field="support"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              role="radiogroup"
              aria-label="Program"
            >
              {supportOptions.map((o) => (
                <Choice
                  key={o.value}
                  name="support"
                  checked={support === o.value}
                  onChange={() => {
                    setSupport(o.value);
                    if (need) setNeed(undefined);
                  }}
                  title={o.label}
                  hint={o.hint}
                />
              ))}
            </div>
            {errors.support && <Err>{errors.support}</Err>}
          </Step>

          {/* Step 2 */}
          <Step n={2} title="Donation frequency">
            <div
              data-field="frequency"
              className="inline-flex rounded-full bg-surface p-1"
              role="radiogroup"
              aria-label="Frequency"
            >
              {(["one-time", "monthly"] as const).map((f) => (
                <label
                  key={f}
                  className={cx(
                    "cursor-pointer rounded-full px-6 py-2.5 font-display text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500",
                    frequency === f ? "bg-navy-800 text-white shadow-sm" : "text-navy-900",
                  )}
                >
                  <input
                    type="radio"
                    name="frequency"
                    className="sr-only"
                    checked={frequency === f}
                    onChange={() => setFrequency(f)}
                  />
                  {f === "one-time" ? "One-time" : "Monthly"}
                </label>
              ))}
            </div>
          </Step>

          {/* Step 3 */}
          <Step n={3} title="Choose amount">
            <div
              data-field="amount"
              className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3"
              role="radiogroup"
              aria-label="Amount"
            >
              {presetAmounts.map((a) => (
                <AmountChip key={a} checked={preset === a} onChange={() => setPreset(a)} label={formatINR(a)} />
              ))}
              <AmountChip checked={preset === "custom"} onChange={() => setPreset("custom")} label="Custom" />
            </div>
            {preset === "custom" && (
              <div className="relative mt-4 max-w-xs">
                <label htmlFor="custom-amount" className="sr-only">
                  Custom amount in rupees
                </label>
                <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted">₹</span>
                <input
                  id="custom-amount"
                  autoFocus
                  inputMode="numeric"
                  value={custom}
                  placeholder={`Minimum ${MIN_AMOUNT}`}
                  onChange={(e) => {
                    setCustom(e.target.value.replace(/\D/g, ""));
                    setErrors((er) => ({ ...er, amount: undefined }));
                  }}
                  className={inputCls(errors.amount) + " pl-9"}
                />
              </div>
            )}
            {errors.amount && <Err>{errors.amount}</Err>}
          </Step>

          {/* Step 4 */}
          <Step n={4} title="Your details">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                label="Full Name"
                required
                k="fullName"
                error={errors.fullName}
                autoComplete="name"
                {...field("fullName")}
              />
              <Input
                label="Email Address"
                required
                k="email"
                type="email"
                error={errors.email}
                autoComplete="email"
                {...field("email")}
              />
              <Input
                label="Mobile Number"
                required
                k="mobile"
                type="tel"
                inputMode="numeric"
                error={errors.mobile}
                autoComplete="tel"
                {...field("mobile")}
              />
              <Input
                label="City / State"
                k="cityState"
                error={errors.cityState}
                autoComplete="address-level2"
                {...field("cityState")}
              />
              <Input
                label="PAN Number"
                hint="Optional — needed for tax-exemption receipts, where applicable."
                k="pan"
                error={errors.pan}
                className="uppercase"
                maxLength={10}
                {...field("pan")}
              />
              <Input
                label="Address"
                hint="If required for receipt / documentation."
                k="address"
                error={errors.address}
                autoComplete="street-address"
                {...field("address")}
              />
            </div>
          </Step>

          {/* Step 5 */}
          <Step n={5} title="Communication">
            <label className="flex cursor-pointer items-start gap-3 text-[0.95rem]">
              <input
                type="checkbox"
                checked={updates}
                onChange={(e) => setUpdates(e.target.checked)}
                className="mt-0.5 size-5 shrink-0 accent-navy-800"
              />
              I would like to receive updates about Aashavahini Foundation&apos;s activities and impact.
            </label>
          </Step>
        </div>

        {/* Summary */}
        <aside ref={summaryRef} className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl bg-navy-900 p-6 text-white shadow-card sm:p-8">
            <h2 className="font-display text-lg font-semibold text-white">Your contribution</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <SumRow label="Supporting" value={need ? needLabel(need)! : supportLabel(support)} />
              <SumRow label="Frequency" value={frequency === "monthly" ? "Monthly" : "One-time"} />
              <div className="border-t border-white/15 pt-4">
                <dt className="text-white/60">Amount</dt>
                <dd className="mt-1 font-display text-4xl font-bold text-sun-400">
                  {amount >= 1 ? formatINR(amount) : "—"}
                  {frequency === "monthly" && amount >= 1 && (
                    <span className="text-base font-medium text-white/70"> / month</span>
                  )}
                </dd>
              </div>
            </dl>

            {serverError && (
              <p role="alert" className="mt-5 rounded-xl bg-red-500/15 p-3 text-sm text-red-100">
                {serverError}
              </p>
            )}

            <button type="submit" disabled={sending} className={buttonClass("primary", "mt-6 w-full")}>
              {sending && <Loader2 aria-hidden className="size-4 animate-spin" />}
              PROCEED TO PAY
            </button>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-white/60">
              <Lock aria-hidden className="size-3.5" /> Pay by UPI · Receipt where applicable
            </p>
          </div>
        </aside>

        {/* Phone: keep the amount and donate button always in reach */}
        <div
          className={cx(
            "fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgb(11_59_140/0.08)] backdrop-blur transition-transform duration-200 lg:hidden",
            !summaryBelow && "translate-y-full",
          )}
          inert={!summaryBelow}
        >
          {serverError && (
            <p role="alert" className="mx-auto mb-2 max-w-xl text-sm text-red-600">
              {serverError}
            </p>
          )}
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs text-muted">{need ? needLabel(need) : supportLabel(support)}</p>
              <p className="font-display text-xl font-bold text-navy-900">
                {amount >= 1 ? formatINR(amount) : "—"}
                {frequency === "monthly" && amount >= 1 && (
                  <span className="text-sm font-medium text-muted"> / month</span>
                )}
              </p>
            </div>
            <button type="submit" disabled={sending} className={buttonClass("primary", "shrink-0 px-5")}>
              {sending && <Loader2 aria-hidden className="size-4 animate-spin" />}
              DONATE
            </button>
          </div>
        </div>
      </form>

      {/* Outside the <form>: the modal has its own form, and forms can't be nested. */}
      {order && (
        <QrPaymentModal
          order={order}
          onClose={() => setOrder(null)}
          onSubmitted={pendingOrder.clear}
          onDone={(status) => finish(order, status)}
        />
      )}
    </>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-8">
      <h2 className="mb-5 flex items-center gap-3 text-lg font-semibold">
        <span className="grid size-8 place-items-center rounded-full bg-sun-50 font-display text-sm text-sun-600">
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Choice({
  name,
  checked,
  onChange,
  title,
  hint,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  hint: string;
}) {
  return (
    <label
      className={cx(
        "flex cursor-pointer flex-col rounded-2xl border-2 p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500",
        checked ? "border-navy-800 bg-brand-50" : "border-line hover:border-navy-800/30",
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span className="font-display font-semibold text-navy-900">{title}</span>
      <span className="mt-1 text-sm text-muted">{hint}</span>
    </label>
  );
}

function AmountChip({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <label
      className={cx(
        "cursor-pointer rounded-2xl border-2 py-3 text-center font-display text-[0.95rem] font-semibold sm:text-base transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500",
        checked ? "border-sun-500 bg-sun-50 text-navy-900" : "border-line text-navy-800 hover:border-sun-400",
      )}
    >
      <input type="radio" name="amount" checked={checked} onChange={onChange} className="sr-only" />
      {label}
    </label>
  );
}

const inputCls = (error?: string) =>
  cx(
    "w-full min-w-0 rounded-xl border bg-white px-4 py-3 text-base focus:outline-none focus:ring-4",
    error ? "border-red-400 focus:ring-red-100" : "border-line focus:border-brand-500 focus:ring-brand-50",
  );

function Input({
  label,
  k,
  hint,
  error,
  required,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; k: string; hint?: string; error?: string }) {
  const id = `d-${k}`;
  return (
    <div data-field={k}>
      <label htmlFor={id} className="mb-2 block text-[0.95rem] font-medium text-navy-900">
        {label}
        {required && <span className="text-sun-600"> *</span>}
      </label>
      <input
        id={id}
        name={k}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        className={cx(inputCls(error), className)}
        {...props}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && <Err id={`${id}-err`}>{error}</Err>}
    </div>
  );
}

function Err({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <p id={id} className="mt-1.5 text-sm text-red-600">
      {children}
    </p>
  );
}

function SumRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-white/60">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
