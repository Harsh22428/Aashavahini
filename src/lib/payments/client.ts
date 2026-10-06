/** Shapes shared by the donate page and the payment modal (safe to import in the browser). */
export type QrOrder = {
  reference: string;
  token: string;
  gateway: "qr_code";
  amount: number;
  frequency: "one-time" | "monthly";
  supporting: string;
  upi_id: string;
  upi_uri: string;
  qr_image: string;
  amount_in_qr: boolean;
  expiry_at: string;
};

export type QrDonorStatus = {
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

const KEY = "asv_qr_order";
const EVENT = "asv-qr-order";
const notify = () => window.dispatchEvent(new Event(EVENT));

/** Remembers an unfinished payment so a donor who closes the tab can come back and submit proof. */
export const pendingOrder = {
  save(order: QrOrder) {
    try {
      localStorage.setItem(KEY, JSON.stringify(order));
    } catch {}
    notify();
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {}
    notify();
  },
  /** For useSyncExternalStore: the raw stored JSON, or null when missing/expired. */
  snapshot(): string | null {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const o = JSON.parse(raw) as QrOrder;
      return new Date(o.expiry_at).getTime() > Date.now() ? raw : null;
    } catch {
      return null;
    }
  },
  subscribe(cb: () => void) {
    window.addEventListener(EVENT, cb);
    window.addEventListener("storage", cb);
    return () => {
      window.removeEventListener(EVENT, cb);
      window.removeEventListener("storage", cb);
    };
  },
};
