/* ===========================================================
   کش سرور با TTL — جلوگیری از درخواست تکراری به منابع بیرونی
   =========================================================== */

interface CacheEntry {
  value: unknown;
  expiresAt: number;
  storedAt: number;
}

const store = new Map<string, CacheEntry>();

export function cacheGet<T>(key: string): T | null {
  const e = store.get(key);
  if (!e) return null;
  if (Date.now() > e.expiresAt) {
    store.delete(key);
    return null;
  }
  return e.value as T;
}

export function cacheSet(key: string, value: unknown, ttlMs: number) {
  store.set(key, { value, expiresAt: Date.now() + ttlMs, storedAt: Date.now() });
  if (store.size > 500) {
    const now = Date.now();
    for (const [k, v] of store) if (now > v.expiresAt) store.delete(k);
  }
}

/** TTLهای استاندارد برنامه */
export const TTL = {
  restaurantsNearby: 6 * 60 * 60 * 1000, // ۶ ساعت
  geocode: 24 * 60 * 60 * 1000, // ۲۴ ساعت
  aiParse: 10 * 60 * 1000, // ۱۰ دقیقه
} as const;
