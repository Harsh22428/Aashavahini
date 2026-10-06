import "server-only";
import { localDb } from "./db-local";
import { supabaseDb } from "./db-supabase";
import type { PaymentsDb } from "./types";

let instance: PaymentsDb | null = null;

/** Supabase when configured; a local JSON store in development; an error in production. */
export function paymentsDb(): PaymentsDb {
  if (instance) return instance;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) instance = supabaseDb(url, key);
  else if (process.env.NODE_ENV !== "production") instance = localDb();
  else throw new Error("Storage is not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  return instance;
}

export const usingLocalDb = () => !(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
