// lib/cache/remote.ts
// Small shared cache in front of the database (Upstash Redis). Every server instance
// sees the same entries, and writes delete them, so a change shows up right away.
//
// It must never break a request: if Redis is missing, slow or down, we read the database.
import { waitUntil } from "@vercel/functions";
import { redis } from "@/lib/redis";

const READ_TIMEOUT_MS = 300;
const DELETE_TIMEOUT_MS = 1500;

/** Wrapped so that a cached `null`/`0`/`""` is different from "not cached". */
type Entry<T> = { v: T };

// Two deployments that share one Redis but use different databases must not mix data.
const scope = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").host;
  } catch {
    return "local";
  }
})();

const fullKey = (key: string) => `cache:${scope}:${key}`;

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Returns the cached value for `key`, or runs `load` and stores its result for `ttlSec`.
 * `shouldCache` can refuse a value (for example one that must always be live).
 * Errors thrown by `load` are passed on and never stored.
 */
export async function remember<T>(
  key: string,
  ttlSec: number,
  load: () => Promise<T>,
  shouldCache: (value: T) => boolean = () => true
): Promise<T> {
  if (!redis) return load();

  try {
    const hit = await withTimeout(redis.get<Entry<T>>(fullKey(key)), READ_TIMEOUT_MS);
    if (hit && typeof hit === "object" && "v" in hit) return hit.v;
  } catch (err) {
    console.warn("[cache] read failed, using the database:", key, err instanceof Error ? err.message : err);
  }

  const value = await load();
  if (shouldCache(value)) {
    waitUntil(
      redis.set(fullKey(key), { v: value } satisfies Entry<T>, { ex: ttlSec }).catch((err: unknown) => {
        console.warn("[cache] write failed:", key, err instanceof Error ? err.message : err);
      })
    );
  }
  return value;
}

/** Deletes entries after a write. Awaited, so the next read is fresh. Never throws. */
export async function forget(...keys: string[]): Promise<void> {
  if (!redis || keys.length === 0) return;
  try {
    await withTimeout(redis.del(...keys.map(fullKey)), DELETE_TIMEOUT_MS);
  } catch (err) {
    // Entries still expire on their own (short TTLs), so this is not fatal.
    console.error("[cache] delete failed:", keys.slice(0, 5).join(", "), err instanceof Error ? err.message : err);
  }
}
