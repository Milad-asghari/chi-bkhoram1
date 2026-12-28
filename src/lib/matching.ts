/* ===========================================================
   تطبیق متن و مواد غذایی — «چی بخورم؟»
   تطبیق «کلمه‌ای» است نه «زیررشته‌ای»؛ تا مثلاً «مرغ» با
   «تخم‌مرغ» یکی گرفته نشود. تفاوت فاصله/نیم‌فاصله نادیده
   گرفته می‌شود و مترادف‌ها از کاتالوگ مواد می‌آیند.
   =========================================================== */

import { CANON_MAP, INGREDIENTS, INGREDIENT_BY_ID, PANTRY_ITEM_IDS } from "./ingredients.js";
import { FOODS } from "./foods.js";

export function normalizeDigits(str: string): string {
  const fa = "۰۱۲۳۴۵۶۷۸۹";
  const ar = "٠١٢٣٤٥٦٧٨٩";
  return String(str).replace(/[۰-۹٠-٩]/g, (ch) => {
    const faIdx = fa.indexOf(ch);
    if (faIdx > -1) return String(faIdx);
    const arIdx = ar.indexOf(ch);
    if (arIdx > -1) return String(arIdx);
    return ch;
  });
}

export function normalizeText(raw: string): string {
  return normalizeDigits(String(raw || ""))
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/تخم[\u200c\s]+مرغ/g, "تخم\u200cمرغ");
}

export function normalizeForMatch(str: string): string {
  return String(str || "").replace(/[\u200c\s]/g, "").trim();
}

export function splitWords(str: string): string[] {
  return normalizeText(str).split(/[\s،,.؟!؛;:()«»"]+/).filter(Boolean);
}

export function wordsOf(str: string): string[] {
  return splitWords(str).map(normalizeForMatch).filter(Boolean);
}

export function canonIngredient(term: string): string {
  const n = normalizeForMatch(normalizeText(term));
  if (!n) return "";
  if (CANON_MAP[n]) return CANON_MAP[n];
  // تطبیق نیم‌فاصله‌دار/فاصله‌دار کاتالوگ
  const raw = normalizeText(term).trim();
  if (INGREDIENT_BY_ID[raw]) return INGREDIENT_BY_ID[raw].id;
  for (const ing of INGREDIENTS) {
    if (normalizeForMatch(ing.name) === n) return ing.id;
    if (ing.synonyms.some((s) => normalizeForMatch(s) === n)) return ing.id;
  }
  return n;
}

export function isKnownIngredient(term: string): boolean {
  if (!normalizeForMatch(term)) return false;
  const c = canonIngredient(term);
  return Boolean(INGREDIENT_BY_ID[c]);
}

export function isPantryIngredient(ingId: string): boolean {
  return PANTRY_ITEM_IDS.has(canonIngredient(ingId));
}

/** آیا ماده‌ی یخچال می‌تواند جای ماده‌ی دستور غذا را بگیرد؟ */
export function ingredientMatches(fridgeName: string, recipeIng: string): boolean {
  const fa = canonIngredient(fridgeName);
  const ra = canonIngredient(recipeIng);
  if (fa && fa === ra) return true;

  const A = wordsOf(fridgeName);
  const B = wordsOf(recipeIng);
  if (!A.length || !B.length) return false;

  const blocked = (w: string) => isPantryIngredient(w);
  // نوع کلی ← نوع خاص: «گوشت» برای «گوشت چرخ‌کرده»
  if (A.length === 1 && B.length > 1 && B[0] === A[0] && !blocked(A[0])) return true;
  return false;
}

const RECIPE_INGREDIENTS_CACHE = new Set<string>();
function recipeIngredients(): Set<string> {
  if (RECIPE_INGREDIENTS_CACHE.size === 0) {
    for (const f of FOODS) for (const i of f.ingredients) RECIPE_INGREDIENTS_CACHE.add(i);
  }
  return RECIPE_INGREDIENTS_CACHE;
}

/**
 * ورودی آزاد یخچال را به مواد جدا می‌کند: ویرگول، «و»، خط جدید — و اگر
 * کاربر فقط با فاصله نوشته بود («مرغ پیاز گوجه»)، با شناسایی بلندترین
 * عبارت‌های معتبر («سیب زمینی» یک ماده است) جدا می‌کند.
 */
export function splitFridgeInput(raw: string): string[] {
  const out: string[] = [];
  normalizeText(raw)
    .split(/[،,؛;\n]+|\s+و\s+/)
    .forEach((part) => {
      const p = part.trim();
      if (!p) return;
      if (isKnownIngredient(p)) { out.push(p); return; }
      const tokens = p.split(/\s+/);
      if (tokens.length === 1) { out.push(p); return; }
      let i = 0;
      while (i < tokens.length) {
        let matched = false;
        for (let j = tokens.length; j > i; j--) {
          const phrase = tokens.slice(i, j).join(" ");
          if (isKnownIngredient(phrase)) { out.push(phrase); i = j; matched = true; break; }
        }
        if (!matched) { out.push(tokens[i]); i++; }
      }
    });
  return out;
}

/** آیتم‌های نامشخص کاربر (برای نمایش پیام «این موارد را نشناختم») */
export function unknownIngredients(names: string[]): string[] {
  return names.filter((n) => n && !isKnownIngredient(n));
}
