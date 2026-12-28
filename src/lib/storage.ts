/* ===========================================================
   ماندگاری اطلاعات کاربر (localStorage نسخه‌دار)
   - پروفایل، یخچال، پسندها، برنامه‌ی هفته و تنظیمات پس از
     خروج و ورود مجدد باقی می‌مانند.
   =========================================================== */

import type { Profile, FridgeItem, FeedbackState, PlanDay } from "./types.js";
import { PANTRY_ITEMS } from "./foods.js";

const STORAGE_KEY = "chibekhoram.store";
const STORAGE_VERSION = 1;

export interface StoreShape {
  version: number;
  profile: Profile;
  fridgeItems: FridgeItem[];
  feedback: FeedbackState;
  plan: PlanDay[] | null;
  shopChecked: Record<string, boolean>;
  savedAt: string;
}

export const DEFAULT_PROFILE: Profile = {
  age: null,
  height: null,
  weight: null,
  gender: "",
  activity: "",
  goal: "",
  favoriteFoods: [],
  dislikedFoods: [],
  allergies: [],
  dietRestrictions: [],
  specialDiet: "",
  budget: null,
  location: null,
};

export const DEFAULT_STORE: StoreShape = {
  version: STORAGE_VERSION,
  profile: DEFAULT_PROFILE,
  fridgeItems: [],
  feedback: { liked: [], disliked: [], rejectedThisSession: [] },
  plan: null,
  shopChecked: {},
  savedAt: "",
};

function isBrowser() {
  return typeof window !== "undefined";
}

function deepMerge<T>(base: T, patch: any): T {
  if (Array.isArray(base)) return (Array.isArray(patch) ? patch : base) as T;
  if (base && typeof base === "object" && patch && typeof patch === "object") {
    const out: any = { ...base };
    for (const k of Object.keys(patch)) {
      if (k in base) out[k] = deepMerge((base as any)[k], patch[k]);
      else out[k] = patch[k];
    }
    return out;
  }
  return (patch === undefined ? base : patch) as T;
}

export function loadStore(): StoreShape {
  if (!isBrowser()) return { ...DEFAULT_STORE, feedback: { ...DEFAULT_STORE.feedback } };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STORE, feedback: { ...DEFAULT_STORE.feedback } };
    const parsed = JSON.parse(raw);
    // نسخه‌بندی و migration ساده
    if (parsed.version !== STORAGE_VERSION) parsed.version = STORAGE_VERSION;
    const merged = deepMerge({ ...DEFAULT_STORE }, parsed);
    merged.feedback.rejectedThisSession = []; // ردشده‌های نوبت قبلی نباید ادامه پیدا کنند
    return merged;
  } catch {
    return { ...DEFAULT_STORE, feedback: { ...DEFAULT_STORE.feedback } };
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

export function saveStore(store: StoreShape) {
  if (!isBrowser()) return;
  const snapshot = { ...store, savedAt: new Date().toISOString() };
  // debounce برای جلوگیری از نوشتن زیاد
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      /* حافظه پر یا غیرفعال — بی‌اهمیت */
    }
  }, 250);
}

/** پیشنهادی برای فرم پروفایل: برچسب‌های چسپیده با ویرگول */
export function splitTags(value: string): string[] {
  return value
    .split(/[،,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}
