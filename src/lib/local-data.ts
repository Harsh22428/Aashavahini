import "server-only";
import os from "node:os";
import path from "node:path";

/**
 * Development-only storage folder used when Supabase isn't configured.
 * Kept OUTSIDE the project on purpose: the Next.js dev server reloads open pages
 * whenever a file inside the project changes, which would close the payment window.
 */
export const LOCAL_DATA_DIR = process.env.LOCAL_DATA_DIR || path.join(os.tmpdir(), "aashavahini-dev-data");
