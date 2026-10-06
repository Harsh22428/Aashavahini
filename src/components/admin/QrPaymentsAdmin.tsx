"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { formatINR } from "@/lib/donation";
import { buttonClass, cx } from "../ui";

type Activation = { status: "pending" | "success" | "failed"; last_error: string | null; attempt_count: number } | null;
type Row = {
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
  verified_at: string | null;
  rejected_at: string | null;
  rejection_reason: string | null;
  admin_notes: string | null;
  activation: Activation;
};
type Tab = "pending" | "verified" | "rejected";
type Sort = "newest" | "oldest" | "amount-desc" | "amount-asc";
type ActivationResult = { status: "success" | "skipped"; note?: string } | { status: "failed"; error: string };

const PAGE = 50;
const TABS: { key: Tab; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "verified", label: "Verified" },
  { key: "rejected", label: "Rejected" },
];
const REJECT_PRESETS = [
  "Amount mismatch",
  "UTR not found in bank statement",
  "Duplicate payment",
  "Screenshot unclear",
];

const fmt = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(
        new Date(iso),
      )
    : "—";

const ERRORS: Record<string, string> = {
  utr_already_verified: "This UTR is already attached to another verified payment.",
  qr_already_verified: "This payment was already verified.",
  qr_already_rejected: "This payment was already rejected.",
  qr_state_changed: "Someone else just updated this payment. The list has been refreshed.",
  qr_not_submitted: "The donor hasn't submitted payment details yet.",
  rejection_reason_required: "Please enter a reason.",
};

export function QrPaymentsAdmin() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("pending");
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState<{ rows: Row[]; count: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [verifying, setVerifying] = useState<Row | null>(null);
  const [rejecting, setRejecting] = useState<Row | null>(null);
  const [exporting, setExporting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const fetchPage = useCallback(
    async (status: Tab, off: number, limit = PAGE) => {
      const res = await fetch(`/api/admin/qr-payments?status=${status}&limit=${limit}&offset=${off}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        throw new Error("Signed out");
      }
      if (!res.ok) throw new Error("Couldn't load payments.");
      return (await res.json()) as { rows: Row[]; count: number };
    },
    [router],
  );

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const d = await fetchPage(tab, offset);
        if (!cancelled) setData(d);
      } catch (e) {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : "Couldn't load payments.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [tab, offset, reloadKey, fetchPage]);

  const reload = () => setReloadKey((k) => k + 1);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = (data?.rows ?? []).filter(
      (r) =>
        !q ||
        [r.name, r.email, r.mobile, r.reference, r.utr ?? "", r.supporting].some((v) => v.toLowerCase().includes(q)),
    );
    const by: Record<Sort, (a: Row, b: Row) => number> = {
      newest: (a, b) => (b.submitted_at ?? "").localeCompare(a.submitted_at ?? ""),
      oldest: (a, b) => (a.submitted_at ?? "").localeCompare(b.submitted_at ?? ""),
      "amount-desc": (a, b) => b.amount - a.amount,
      "amount-asc": (a, b) => a.amount - b.amount,
    };
    return [...filtered].sort(by[sort]);
  }, [data, query, sort]);

  async function exportCsv() {
    setExporting(true);
    try {
      const all: Row[] = [];
      for (let off = 0; ; off += 200) {
        const page = await fetchPage(tab, off, 200);
        all.push(...page.rows);
        if (all.length >= page.count || page.rows.length === 0) break;
      }
      downloadCsv(`qr-payments-${tab}-${new Date().toISOString().slice(0, 10)}.csv`, all);
    } catch {
      alert("Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  const count = data?.count ?? 0;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl">QR Payments</h1>
          <p className="mt-1 text-sm text-muted">
            Check each payment against your bank / UPI statement before verifying.
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={reload} className={buttonClass("outline", "px-4 py-2 text-sm")}>
            <RefreshCw aria-hidden className={cx("size-4", loading && "animate-spin")} /> Refresh
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={exporting || count === 0}
            className={buttonClass("outline", "px-4 py-2 text-sm")}
          >
            {exporting ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : (
              <Download aria-hidden className="size-4" />
            )}
            Export CSV
          </button>
        </div>
      </div>

      <div role="tablist" aria-label="Status" className="mt-6 inline-flex rounded-full bg-white p-1 shadow-card">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => {
              setTab(t.key);
              setOffset(0);
            }}
            className={cx(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors sm:px-5",
              tab === t.key ? "bg-navy-800 text-white" : "text-navy-900 hover:bg-surface",
            )}
          >
            {t.label}
            {tab === t.key && data && <span className="ml-1.5 opacity-75">({count})</span>}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, mobile, reference or UTR"
            className="w-full rounded-xl border border-line bg-white py-2.5 pr-4 pl-10 text-base focus:border-brand-500 focus:ring-4 focus:ring-brand-50 focus:outline-none"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          Sort
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="rounded-xl border border-line bg-white px-3 py-2.5 text-base text-ink"
          >
            <option value="newest">Newest submitted</option>
            <option value="oldest">Oldest submitted</option>
            <option value="amount-desc">Amount: high to low</option>
            <option value="amount-asc">Amount: low to high</option>
          </select>
        </label>
      </div>

      {loadError && (
        <p role="alert" className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          {loadError}
        </p>
      )}

      {!loadError && data && rows.length === 0 && !loading && (
        <div className="mt-6 rounded-3xl border border-dashed border-line bg-white p-10 text-center text-muted">
          {query ? "No payments match your search." : `No ${tab} payments.`}
        </div>
      )}

      {rows.length > 0 && (
        <>
          {/* Desktop table */}
          <div className="mt-6 hidden overflow-x-auto rounded-3xl border border-line bg-white shadow-card xl:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-50 font-display text-xs text-navy-900 uppercase">
                <tr>
                  {["Donor", "Supporting", "Amount", "Proof", "Status", "Submitted / paid", ""].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="font-medium text-navy-900">{r.name}</p>
                      <p className="text-xs text-muted">{r.email}</p>
                      <p className="text-xs text-muted">{r.mobile}</p>
                      <p className="mt-1 font-mono text-[0.7rem] text-muted">{r.reference}</p>
                    </td>
                    <td className="px-4 py-3">
                      {r.supporting}
                      {r.frequency === "monthly" && <span className="block text-xs text-muted">Monthly</span>}
                    </td>
                    <td className="px-4 py-3 font-semibold whitespace-nowrap text-navy-900">{formatINR(r.amount)}</td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs">
                        {r.utr ?? <em className="font-sans text-muted not-italic">Screenshot only</em>}
                      </p>
                      <div className="mt-1">
                        <ScreenshotLink url={r.screenshot_url} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge row={r} />
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap">
                      <p>{fmt(r.submitted_at)}</p>
                      <p className="mt-0.5 text-muted">Paid: {fmt(r.paid_at)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <RowActions
                        row={r}
                        tab={tab}
                        onVerify={setVerifying}
                        onReject={setRejecting}
                        onChanged={reload}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phone / tablet cards */}
          <ul className="mt-6 grid gap-3 md:grid-cols-2 xl:hidden">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-col rounded-3xl border border-line bg-white p-5 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-navy-900">{r.name}</p>
                    <p className="truncate text-xs text-muted">
                      {r.email} · {r.mobile}
                    </p>
                  </div>
                  <p className="font-display text-lg font-bold text-navy-900">{formatINR(r.amount)}</p>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  <Info k="Reference" v={r.reference} mono />
                  <Info k="UTR" v={r.utr ?? "Screenshot only"} mono={!!r.utr} />
                  <Info k="Supporting" v={r.supporting} />
                  <Info k="Submitted" v={fmt(r.submitted_at)} />
                  <Info k="Paid at" v={fmt(r.paid_at)} />
                  <div>
                    <dt className="text-muted">Status</dt>
                    <dd className="mt-0.5">
                      <StatusBadge row={r} />
                    </dd>
                  </div>
                </dl>
                <div className="mt-auto flex flex-wrap items-center gap-3 pt-4">
                  <ScreenshotLink url={r.screenshot_url} />
                  <div className="ml-auto">
                    <RowActions row={r} tab={tab} onVerify={setVerifying} onReject={setRejecting} onChanged={reload} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {count > PAGE && (
        <div className="mt-6 flex items-center justify-between text-sm">
          <p className="text-muted">
            {offset + 1}–{Math.min(offset + PAGE, count)} of {count}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={offset === 0}
              onClick={() => setOffset((o) => Math.max(0, o - PAGE))}
              className={buttonClass("outline", "px-4 py-2 text-sm")}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={offset + PAGE >= count}
              onClick={() => setOffset((o) => o + PAGE)}
              className={buttonClass("outline", "px-4 py-2 text-sm")}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {verifying && (
        <VerifyDialog
          row={verifying}
          onClose={(changed) => {
            setVerifying(null);
            if (changed) reload();
          }}
        />
      )}
      {rejecting && (
        <RejectDialog
          row={rejecting}
          onClose={(changed) => {
            setRejecting(null);
            if (changed) reload();
          }}
        />
      )}
    </div>
  );
}

function Info({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted">{k}</dt>
      <dd className={cx("mt-0.5 break-all text-navy-900", mono && "font-mono")}>{v}</dd>
    </div>
  );
}

function ScreenshotLink({ url }: { url: string | null }) {
  if (!url) return <span className="text-xs text-muted">—</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-sm font-medium text-brand-500 hover:underline"
    >
      View <ExternalLink aria-hidden className="size-3.5" />
    </a>
  );
}

function StatusBadge({ row }: { row: Row }) {
  if (row.rejected_at)
    return <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">Rejected</span>;
  if (row.verified_at) {
    const failed = row.activation?.status === "failed";
    return (
      <span
        className={cx(
          "rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
          failed ? "bg-sun-50 text-sun-600" : "bg-green-50 text-green-700",
        )}
        title={failed ? (row.activation?.last_error ?? "") : undefined}
      >
        {failed ? "Verified · email failed" : "Verified"}
      </span>
    );
  }
  return <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-navy-800">Pending</span>;
}

function RowActions({
  row,
  tab,
  onVerify,
  onReject,
  onChanged,
}: {
  row: Row;
  tab: Tab;
  onVerify: (r: Row) => void;
  onReject: (r: Row) => void;
  onChanged: () => void;
}) {
  const [retrying, setRetrying] = useState(false);
  if (tab === "pending")
    return (
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onVerify(row)}
          className={buttonClass("secondary", "px-4! py-2! text-sm!")}
        >
          Verify
        </button>
        <button type="button" onClick={() => onReject(row)} className={buttonClass("outline", "px-4! py-2! text-sm!")}>
          Reject
        </button>
      </div>
    );
  if (tab === "verified" && row.activation?.status === "failed")
    return (
      <button
        type="button"
        disabled={retrying}
        onClick={async () => {
          setRetrying(true);
          const res = await post(`/api/admin/qr-payments/${row.id}/retry-activation`, {});
          setRetrying(false);
          if (res.activation?.status === "failed") alert(`Still failing: ${res.activation.error}`);
          onChanged();
        }}
        className={buttonClass("outline", "px-4! py-2! text-sm!")}
      >
        {retrying && <Loader2 aria-hidden className="size-3.5 animate-spin" />} Retry email
      </button>
    );
  if (tab === "rejected" && row.rejection_reason)
    return <p className="max-w-48 text-xs text-muted">{row.rejection_reason}</p>;
  return null;
}

async function post(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, ...data };
}

/** Native <dialog> wrapper: focus trap, Escape and backdrop for free. */
function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-0 mt-auto max-h-[100dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-white p-0 text-ink shadow-2xl backdrop:bg-navy-950/60 sm:m-auto sm:max-w-lg sm:rounded-3xl"
    >
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 rounded-full p-2 hover:bg-surface">
          <X className="size-5" />
        </button>
      </div>
      <div className="px-6 py-5">{children}</div>
    </dialog>
  );
}

function Summary({ row }: { row: Row }) {
  return (
    <dl className="divide-y divide-line rounded-2xl bg-surface text-sm">
      {[
        ["Donor", `${row.name} · ${row.email} · ${row.mobile}`],
        ["Supporting", row.supporting + (row.frequency === "monthly" ? " (monthly)" : "")],
        ["Amount", formatINR(row.amount)],
        ["UTR", row.utr ?? "Screenshot only"],
        ["Paid at", fmt(row.paid_at)],
        ["Reference", row.reference],
      ].map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 px-4 py-2.5">
          <dt className="text-muted">{k}</dt>
          <dd className="text-right font-medium break-all text-navy-900">{v}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 px-4 py-2.5">
        <dt className="text-muted">Screenshot</dt>
        <dd>
          <ScreenshotLink url={row.screenshot_url} />
        </dd>
      </div>
    </dl>
  );
}

function VerifyDialog({ row, onClose }: { row: Row; onClose: (changed: boolean) => void }) {
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ActivationResult | null>(null);

  async function verify() {
    setBusy(true);
    setError(null);
    const res = await post(`/api/admin/qr-payments/${row.id}/verify`, { admin_notes: notes });
    setBusy(false);
    if (res.ok) setResult(res.activation);
    else setError(ERRORS[res.error] ?? "Verification failed. Please try again.");
  }

  return (
    <Dialog title={result ? "Payment verified" : "Verify payment"} onClose={() => onClose(!!result)}>
      {result ? (
        <div className="text-center">
          <CheckCircle2 aria-hidden className="mx-auto size-12 text-green-600" />
          <p className="mt-3 font-medium text-navy-900">
            {formatINR(row.amount)} from {row.name} is verified.
          </p>
          {result.status === "failed" ? (
            <p className="mt-3 rounded-2xl bg-sun-50 p-3 text-left text-sm text-navy-900">
              The confirmation email failed: {result.error}. You can retry from the Verified tab.
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted">{"note" in result && result.note ? result.note : "Done."}</p>
          )}
          <button type="button" onClick={() => onClose(true)} className={buttonClass("secondary", "mt-6")}>
            Close
          </button>
        </div>
      ) : (
        <>
          <Summary row={row} />
          <p className="mt-4 flex gap-2 rounded-2xl bg-sun-50 p-3 text-sm text-navy-900">
            <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-sun-600" />
            Confirm the {row.utr ? "UTR and " : ""}amount match your bank / UPI statement before verifying.
          </p>
          <label className="mt-4 block text-sm font-medium text-navy-900">
            Internal notes (optional)
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              maxLength={1000}
              className="mt-1.5 w-full rounded-xl border border-line px-3 py-2 text-base font-normal focus:border-brand-500 focus:ring-4 focus:ring-brand-50 focus:outline-none"
            />
          </label>
          {error && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => onClose(false)} className={buttonClass("ghost", "sm:px-4!")}>
              Cancel
            </button>
            <button type="button" onClick={verify} disabled={busy} className={buttonClass("secondary")}>
              {busy ? (
                <Loader2 aria-hidden className="size-4 animate-spin" />
              ) : (
                <CheckCircle2 aria-hidden className="size-4" />
              )}
              Verify &amp; confirm
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}

function RejectDialog({ row, onClose }: { row: Row; onClose: (changed: boolean) => void }) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reject() {
    if (!reason.trim()) return setError(ERRORS.rejection_reason_required);
    setBusy(true);
    setError(null);
    const res = await post(`/api/admin/qr-payments/${row.id}/reject`, { rejection_reason: reason });
    setBusy(false);
    if (res.ok) onClose(true);
    else setError(ERRORS[res.error] ?? "Rejection failed. Please try again.");
  }

  return (
    <Dialog title="Reject payment" onClose={() => onClose(false)}>
      <Summary row={row} />
      <label htmlFor="reject-reason" className="mt-4 block text-sm font-medium text-navy-900">
        Reason <span className="font-normal text-muted">(shown to the donor)</span>
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        {REJECT_PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setReason(p)}
            className="rounded-full border border-line px-3 py-1.5 text-xs hover:border-navy-800"
          >
            {p}
          </button>
        ))}
      </div>
      <textarea
        id="reject-reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        rows={3}
        maxLength={500}
        required
        className="mt-2 w-full rounded-xl border border-line px-3 py-2 text-base focus:border-brand-500 focus:ring-4 focus:ring-brand-50 focus:outline-none"
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={() => onClose(false)} className={buttonClass("ghost", "sm:px-4!")}>
          Cancel
        </button>
        <button
          type="button"
          onClick={reject}
          disabled={busy}
          className={buttonClass("primary", "bg-red-600! text-white! hover:bg-red-700!")}
        >
          {busy ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <XCircle aria-hidden className="size-4" />}
          Reject payment
        </button>
      </div>
    </Dialog>
  );
}

function downloadCsv(filename: string, rows: Row[]) {
  // Prefix cells that spreadsheet apps would treat as formulas.
  const cell = (v: unknown) => {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const header = [
    "id",
    "reference",
    "donor_name",
    "donor_email",
    "mobile",
    "supporting",
    "frequency",
    "amount",
    "utr",
    "status",
    "submitted_at",
    "paid_at",
    "verified_at",
    "rejected_at",
    "rejection_reason",
  ];
  const lines = rows.map((r) =>
    [
      r.id,
      r.reference,
      r.name,
      r.email,
      r.mobile,
      r.supporting,
      r.frequency,
      r.amount,
      r.utr ?? "Screenshot only",
      r.rejected_at ? "rejected" : r.verified_at ? "verified" : "pending",
      r.submitted_at,
      r.paid_at,
      r.verified_at,
      r.rejected_at,
      r.rejection_reason,
    ]
      .map(cell)
      .join(","),
  );
  const blob = new Blob(["﻿" + [header.join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
