import "server-only";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { LOCAL_DATA_DIR } from "./local-data";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function makeReference(code: string) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const tail = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `ASV-${code}-${tail}`;
}

/**
 * Saves a row to Supabase when configured, otherwise appends to a local
 * JSONL file in LOCAL_DATA_DIR (development only — serverless hosts have a read-only disk).
 */
export async function saveRow(table: "submissions", row: Record<string, unknown>) {
  if (SUPABASE_URL && SUPABASE_KEY) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(row),
    });
    if (!res.ok) throw new Error(`Supabase insert failed: ${res.status} ${await res.text()}`);
    return;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("Storage is not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  }

  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await appendFile(
    path.join(LOCAL_DATA_DIR, `${table}.jsonl`),
    JSON.stringify({ ...row, created_at: new Date().toISOString() }) + "\n",
  );
}
