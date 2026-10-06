import "server-only";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { LOCAL_DATA_DIR } from "@/lib/local-data";
import { signLocalScreenshot } from "./local-sign";
import type { ActivationRow, DonationRow, PaymentsDb, QrPayment, QrRow } from "./types";

/**
 * Development-only stand-in for Supabase: a JSON file plus a folder of uploads.
 * It mirrors the database rules (UTR uniqueness, conditional updates) so the
 * flow can be tested end to end before Supabase is connected.
 */
type Store = {
  seq: number;
  donations: DonationRow[];
  qr: QrRow[];
  activations: ActivationRow[];
  audit: unknown[];
};

const DIR = LOCAL_DATA_DIR;
const FILE = path.join(DIR, "payments-db.json");
export const LOCAL_UPLOADS = path.join(DIR, "uploads");

let queue: Promise<unknown> = Promise.resolve();

async function load(): Promise<Store> {
  try {
    return JSON.parse(await readFile(FILE, "utf8"));
  } catch {
    return { seq: 0, donations: [], qr: [], activations: [], audit: [] };
  }
}

/** Serialises writes so concurrent requests can't overwrite each other. */
function tx<T>(fn: (s: Store) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const s = await load();
    const result = await fn(s);
    await mkdir(DIR, { recursive: true });
    // Write-then-rename so a concurrent read never sees a half-written file.
    const tmp = `${FILE}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(s, null, 2));
    await rename(tmp, FILE);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

const join = (s: Store, d: DonationRow | undefined): QrPayment | null => {
  const qr = d && s.qr.find((q) => q.payment_id === d.id);
  return d && qr && d.gateway === "qr_code" ? { donation: d, qr } : null;
};

export function localDb(): PaymentsDb {
  return {
    createQrDonation: (donation, qrInput) =>
      tx((s) => {
        const now = new Date().toISOString();
        const d: DonationRow = { ...donation, id: ++s.seq, created_at: now };
        const qr: QrRow = {
          id: d.id,
          payment_id: d.id,
          ...qrInput,
          utr_submitted: null,
          screenshot_path: null,
          submitted_at: null,
          paid_at: null,
          verified_by: null,
          verified_at: null,
          rejected_at: null,
          rejection_reason: null,
          admin_notes: null,
          created_at: now,
          updated_at: now,
        };
        s.donations.push(d);
        s.qr.push(qr);
        return { donation: d, qr };
      }),

    getById: async (id) => {
      const s = await load();
      return join(
        s,
        s.donations.find((d) => d.id === id),
      );
    },

    getByReference: async (reference) => {
      const s = await load();
      return join(
        s,
        s.donations.find((d) => d.reference === reference),
      );
    },

    submitProof: (paymentId, proof) =>
      tx((s) => {
        const qr = s.qr.find((q) => q.payment_id === paymentId);
        if (!qr) return "not_found" as const;
        if (qr.submitted_at) return "already_submitted" as const;
        if (new Date(qr.expiry_at) <= new Date()) return "expired" as const;
        if (
          proof.utr &&
          s.qr.some((q) => !q.rejected_at && q.utr_submitted?.toLowerCase() === proof.utr!.toLowerCase())
        )
          return "utr_in_use" as const;
        const now = new Date().toISOString();
        Object.assign(qr, {
          utr_submitted: proof.utr,
          screenshot_path: proof.screenshot_path,
          paid_at: proof.paid_at,
          submitted_at: now,
          updated_at: now,
        });
        return "ok" as const;
      }),

    list: async (status, limit, offset) => {
      const s = await load();
      const all = s.qr
        .filter((q) =>
          status === "pending"
            ? q.submitted_at && !q.verified_at && !q.rejected_at
            : status === "verified"
              ? q.verified_at
              : q.rejected_at,
        )
        .sort((a, b) => (b.submitted_at ?? "").localeCompare(a.submitted_at ?? ""))
        .map((q) =>
          join(
            s,
            s.donations.find((d) => d.id === q.payment_id),
          ),
        )
        .filter((r): r is QrPayment => r !== null);
      return { rows: all.slice(offset, offset + limit), count: all.length };
    },

    utrVerifiedElsewhere: async (utr, paymentId) => {
      const s = await load();
      return s.qr.some(
        (q) => q.payment_id !== paymentId && q.verified_at && q.utr_submitted?.toLowerCase() === utr.toLowerCase(),
      );
    },

    markVerified: (paymentId, by, notes) =>
      tx((s) => {
        const qr = s.qr.find((q) => q.payment_id === paymentId);
        if (!qr || !qr.submitted_at || qr.verified_at || qr.rejected_at) return false;
        const now = new Date().toISOString();
        Object.assign(qr, { verified_at: now, verified_by: by, admin_notes: notes, updated_at: now });
        s.donations.find((d) => d.id === paymentId)!.status = "success";
        return true;
      }),

    markRejected: (paymentId, reason) =>
      tx((s) => {
        const qr = s.qr.find((q) => q.payment_id === paymentId);
        if (!qr || qr.verified_at || qr.rejected_at) return false;
        const now = new Date().toISOString();
        Object.assign(qr, { rejected_at: now, rejection_reason: reason, updated_at: now });
        s.donations.find((d) => d.id === paymentId)!.status = "failed";
        return true;
      }),

    getActivation: async (paymentId) => (await load()).activations.find((a) => a.payment_id === paymentId) ?? null,

    getActivations: async (ids) => (await load()).activations.filter((a) => ids.includes(a.payment_id)),

    saveActivation: (row) =>
      tx((s) => {
        const existing = s.activations.find((a) => a.payment_id === row.payment_id);
        if (existing) Object.assign(existing, row);
        else
          s.activations.push({
            status: "pending",
            attempt_count: 0,
            last_error: null,
            first_attempt_at: new Date().toISOString(),
            last_attempt_at: new Date().toISOString(),
            succeeded_at: null,
            ...row,
          });
      }),

    audit: (entry) =>
      tx((s) => {
        s.audit.push({ ...entry, created_at: new Date().toISOString() });
      }),

    uploadScreenshot: async (p, bytes) => {
      const file = path.join(LOCAL_UPLOADS, p);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, bytes, { flag: "wx" });
    },

    deleteScreenshot: async (p) => {
      await rm(path.join(LOCAL_UPLOADS, p), { force: true });
    },

    screenshotUrl: async (p) => (p ? signLocalScreenshot(p) : null),
  };
}
