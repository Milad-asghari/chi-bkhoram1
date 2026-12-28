/* ===========================================================
   تجزیه‌ی متن آزاد (موتور محلی — fallback هوش مصنوعی)
   علاوه بر کلمات کلیدی ثابت، هر نام غذا یا ماده‌ای که در خود
   فهرست غذاها باشد به‌عنوان «خواسته» شناخته می‌شود.
   اگر هوش مصنوعی فعال باشد، اول از AI استفاده می‌شود و این
   موتور فقط هنگام قطعی سرویس به‌کار می‌رود.
   =========================================================== */

import { FOODS, PANTRY_ITEMS } from "./foods.js";
import { INGREDIENTS } from "./ingredients.js";
import { normalizeText, normalizeForMatch, wordsOf } from "./matching.js";
import type { Condition } from "./types.js";

const WANT_STOP_WORDS = [
  "با", "و", "در", "از", "به", "را", "که", "برای", "یا", "ولی", "اما", "هم", "تو", "توی", "من", "ما",
  "یه", "یک", "غذا", "غذای", "غذایی", "چیز", "چیزی", "می‌خوام", "میخوام", "می‌خواهم", "میخواهم", "خوام",
  "دوست", "دارم", "ندارم", "نمی‌خوام", "نمیخوام", "امشب", "امروز", "شب", "ظهر", "صبح", "شام", "ناهار", "نهار",
  "صبحانه", "عصرانه", "میان‌وعده", "سبک", "سنگین", "سالم", "ارزان", "ارزون", "اقتصادی", "زیر", "کمتر",
  "بیشتر", "تومان", "هزار", "میلیون", "دقیقه", "ساعت", "نیم", "بدون", "خیلی", "یکم", "کمی", "باشه",
  "باشد", "هست", "نه", "فقط", "لطفا", "لطفاً", "ایرانی", "فست‌فود", "دریایی", "پخته", "ساده", "رژیمی",
].map(normalizeForMatch);

let FOOD_VOCAB: Map<string, string> | null = null;
function foodVocab(): Map<string, string> {
  if (FOOD_VOCAB) return FOOD_VOCAB;
  FOOD_VOCAB = new Map();
  const add = (display: string) => {
    const key = normalizeForMatch(display);
    if (!key || /^\d+$/.test(key) || WANT_STOP_WORDS.includes(key)) return;
    if (!FOOD_VOCAB!.has(key)) FOOD_VOCAB!.set(key, display);
  };
  for (const f of FOODS) {
    for (const w of f.name.split(/[\s،،]+/)) add(w);
    for (const ing of f.ingredients) {
      for (const w of ing.split(/[\s،،]+/)) add(w);
      add(ing);
    }
  }
  for (const g of INGREDIENTS) {
    if (!/\s/.test(g.name)) add(g.name);
    for (const s of g.synonyms) if (!/\s/.test(s)) add(s);
  }
  return FOOD_VOCAB;
}

export function extractWantTerms(text: string, excludeList?: string[]): string[] {
  const vocab = foodVocab();
  const excluded = new Set((excludeList || []).map((x) => normalizeForMatch(normalizeText(x))));
  const found: string[] = [];
  for (const tok of wordsOf(text)) {
    if (/^\d+$/.test(tok) || WANT_STOP_WORDS.includes(tok)) continue;
    const candidates = [tok, tok.replace(/ها$/, ""), tok.replace(/ای$/, ""), tok.replace(/ی$/, "")];
    const hit = candidates.find((c) => c && vocab.has(c));
    if (hit && !excluded.has(hit)) {
      const display = vocab.get(hit)!;
      if (!found.includes(display)) found.push(display);
    }
  }
  return found;
}

export function parseQuickText(rawText: string): Condition {
  const text = normalizeText(rawText);
  const condition: Condition = {
    meal: "",
    time: null,
    budget: null,
    cuisine: "",
    weightPref: "",
    excludeToday: [],
    wantTerms: [],
    preferHealthy: false,
    freeText: rawText,
  };

  if (/صبحانه/.test(text)) condition.meal = "breakfast";
  else if (/ناهار|نهار|ظهر/.test(text)) condition.meal = "lunch";
  else if (/شام|امشب/.test(text)) condition.meal = "dinner";
  else if (/میان[\u200c\s]?وعده|عصرانه/.test(text)) condition.meal = "snack";
  else if (/صبح/.test(text)) condition.meal = "breakfast";
  else if (/شب/.test(text)) condition.meal = "dinner";

  if (/سبک/.test(text)) condition.weightPref = "light";
  if (/سنگین|سیرکننده/.test(text)) condition.weightPref = "heavy";
  if (/سالم|رژیمی/.test(text)) condition.preferHealthy = true;

  if (/ایرانی/.test(text)) condition.cuisine = "ایرانی";
  if (/فست[\u200c\s]?فود/.test(text)) condition.cuisine = "فست‌فود";
  if (/دریایی/.test(text)) condition.cuisine = "دریایی";

  // زمان
  const minMatch = text.match(/(\d+)\s*دقیقه/);
  const hourMatch = text.match(/(\d+)\s*ساعت/);
  if (minMatch) condition.time = parseInt(minMatch[1], 10);
  else if (/نیم\s*ساعت/.test(text)) condition.time = 30;
  else if (hourMatch) condition.time = parseInt(hourMatch[1], 10) * 60;
  else if (/یک\s*ساعت/.test(text)) condition.time = 60;

  // بودجه
  const budgetMatch = text.match(/(\d+)\s*هزار\s*تومان/);
  const millionMatch = text.match(/(\d+(?:\.\d+)?)\s*میلیون/);
  if (budgetMatch) {
    condition.budget = parseInt(budgetMatch[1], 10) * 1000;
  } else if (millionMatch) {
    condition.budget = Math.round(parseFloat(millionMatch[1]) * 1000000);
  } else {
    const tomanMatch = text.match(/(\d{4,})\s*تومان/);
    if (tomanMatch) condition.budget = parseInt(tomanMatch[1], 10);
  }

  // حذف‌ها
  const W = "[آ-یءa-zA-Z\\u200c]+";
  const NEG = "(?:دوست\\s+ندارم|نمی[\\u200c\\s]?خوام|نمی[\\u200c\\s]?خواهم)";
  const excludePatterns = [
    new RegExp(`بدون\\s+(${W}(?:\\s+و\\s+${W})*)`, "g"),
    new RegExp(`(${W})\\s+(?:هم\\s+)?${NEG}`, "g"),
    new RegExp(`${NEG}\\s+(${W})`, "g"),
  ];
  for (const re of excludePatterns) {
    let m;
    while ((m = re.exec(text)) !== null) {
      for (const word of m[1].split(/\s+و\s+/)) {
        if (
          word &&
          !WANT_STOP_WORDS.includes(normalizeForMatch(word)) &&
          !condition.excludeToday!.includes(word)
        ) {
          condition.excludeToday!.push(word);
        }
      }
    }
  }

  condition.wantTerms = extractWantTerms(text, condition.excludeToday);
  return condition;
}

export const PARSER_PANTRY_HINT = PANTRY_ITEMS.slice(0, 4).join("، ");
