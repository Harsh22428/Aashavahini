import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { paymentScreenshotsBucket } from "./config";
import type { ActivationRow, PaymentsDb, QrPayment, QrRow } from "./types";

const SIGNED_URL_SECONDS = 600;

export function supabaseDb(url: string, key: string): PaymentsDb {
  const sb: SupabaseClient = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const bucket = paymentScreenshotsBucket();

  const fail = (what: string, error: { message: string }) => {
    throw new Error(`${what}: ${error.message}`);
  };

  const withQr = "*, qr:qr_payment_details!inner(*)";
  const toPayment = (row: Record<string, unknown> | null): QrPayment | null => {
    if (!row) return null;
    const { qr, ...donation } = row as { qr: QrRow | QrRow[] };
    return { donation: donation as unknown as QrPayment["donation"], qr: Array.isArray(qr) ? qr[0] : qr };
  };

  return {
    async createQrDonation(donation, qr) {
      const { data: d, error } = await sb.from("donations").insert(donation).select().single();
      if (error || !d) fail("donation insert failed", error!);
      const { data: q, error: qErr } = await sb
        .from("qr_payment_details")
        .insert({ payment_id: d.id, ...qr })
        .select()
        .single();
      if (qErr || !q) {
        await sb.from("donations").delete().eq("id", d.id);
        fail("qr insert failed", qErr!);
      }
      return { donation: d, qr: q };
    },

    async getById(id) {
      const { data, error } = await sb
        .from("donations")
        .select(withQr)
        .eq("id", id)
        .eq("gateway", "qr_code")
        .maybeSingle();
      if (error) fail("payment lookup failed", error);
      return toPayment(data);
    },

    async getByReference(reference) {
      const { data, error } = await sb
        .from("donations")
        .select(withQr)
        .eq("reference", reference)
        .eq("gateway", "qr_code")
        .maybeSingle();
      if (error) fail("payment lookup failed", error);
      return toPayment(data);
    },

    async submitProof(paymentId, proof) {
      const now = new Date().toISOString();
      const { data, error } = await sb
        .from("qr_payment_details")
        .update({
          utr_submitted: proof.utr,
          screenshot_path: proof.screenshot_path,
          paid_at: proof.paid_at,
          submitted_at: now,
          updated_at: now,
        })
        .eq("payment_id", paymentId)
        .is("submitted_at", null)
        .gt("expiry_at", now)
        .select("payment_id");
      if (error) {
        if (error.code === "23505") return "utr_in_use"; // unique index on lower(utr)
        fail("proof submit failed", error);
      }
      if (data && data.length) return "ok";
      const { data: qr } = await sb
        .from("qr_payment_details")
        .select("submitted_at, expiry_at")
        .eq("payment_id", paymentId)
        .maybeSingle();
      if (!qr) return "not_found";
      return qr.submitted_at ? "already_submitted" : "expired";
    },

    async list(status, limit, offset) {
      let q = sb
        .from("qr_payment_details")
        .select("*, donation:donations!inner(*)", { count: "exact" })
        .eq("donation.gateway", "qr_code")
        .order("submitted_at", { ascending: false, nullsFirst: false })
        .range(offset, offset + limit - 1);
      if (status === "pending") q = q.not("submitted_at", "is", null).is("verified_at", null).is("rejected_at", null);
      else if (status === "verified") q = q.not("verified_at", "is", null);
      else q = q.not("rejected_at", "is", null);
      const { data, count, error } = await q;
      if (error) fail("qr list failed", error);
      const rows = (data ?? []).map(({ donation, ...qr }) => ({ donation, qr: qr as QrRow }));
      return { rows, count: count ?? rows.length };
    },

    async utrVerifiedElsewhere(utr, paymentId) {
      // ilike with escaped wildcards = case-insensitive exact match
      const pattern = utr.replace(/[\\%_]/g, (c) => "\\" + c);
      const { data, error } = await sb
        .from("qr_payment_details")
        .select("payment_id")
        .ilike("utr_submitted", pattern)
        .not("verified_at", "is", null)
        .neq("payment_id", paymentId)
        .limit(1);
      if (error) fail("utr check failed", error);
      return !!data?.length;
    },

    async markVerified(paymentId, by, notes) {
      const now = new Date().toISOString();
      const { data, error } = await sb
        .from("qr_payment_details")
        .update({ verified_at: now, verified_by: by, admin_notes: notes, updated_at: now })
        .eq("payment_id", paymentId)
        .not("submitted_at", "is", null)
        .is("verified_at", null)
        .is("rejected_at", null)
        .select("payment_id");
      if (error) fail("verify failed", error);
      if (!data?.length) return false;
      const { error: e2 } = await sb.from("donations").update({ status: "success" }).eq("id", paymentId);
      if (e2) fail("donation status update failed", e2);
      return true;
    },

    async markRejected(paymentId, reason) {
      const now = new Date().toISOString();
      const { data, error } = await sb
        .from("qr_payment_details")
        .update({ rejected_at: now, rejection_reason: reason, updated_at: now })
        .eq("payment_id", paymentId)
        .is("verified_at", null)
        .is("rejected_at", null)
        .select("payment_id");
      if (error) fail("reject failed", error);
      if (!data?.length) return false;
      const { error: e2 } = await sb.from("donations").update({ status: "failed" }).eq("id", paymentId);
      if (e2) fail("donation status update failed", e2);
      return true;
    },

    async getActivation(paymentId) {
      const { data, error } = await sb
        .from("payment_activations")
        .select("*")
        .eq("payment_id", paymentId)
        .maybeSingle();
      if (error) fail("activation lookup failed", error);
      return data as ActivationRow | null;
    },

    async getActivations(ids) {
      if (!ids.length) return [];
      const { data, error } = await sb.from("payment_activations").select("*").in("payment_id", ids);
      if (error) fail("activation lookup failed", error);
      return (data ?? []) as ActivationRow[];
    },

    async saveActivation(row) {
      const { error } = await sb.from("payment_activations").upsert(row, { onConflict: "payment_id" });
      if (error) fail("activation save failed", error);
    },

    async audit(entry) {
      const { error } = await sb.from("admin_audit_log").insert(entry);
      if (error) console.error("audit log failed", error.message);
    },

    async uploadScreenshot(path, bytes, contentType) {
      const { error } = await sb.storage.from(bucket).upload(path, bytes, { contentType, upsert: false });
      if (error) fail("screenshot upload failed", error);
    },

    async deleteScreenshot(path) {
      await sb.storage.from(bucket).remove([path]);
    },

    async screenshotUrl(path) {
      if (!path) return null;
      const { data } = await sb.storage.from(bucket).createSignedUrl(path, SIGNED_URL_SECONDS);
      return data?.signedUrl ?? null;
    },
  };
}
