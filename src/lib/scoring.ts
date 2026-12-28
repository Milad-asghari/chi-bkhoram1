/* ===========================================================
   موتور پیشنهاد غذا — «چی بخورم؟»
   امتیازدهی قاعده‌محور شفاف: هر پیشنهاد با «دلیل» همراه است.

   ⚠️ صادق‌بودن داده: پایگاه غذا قیمت واقعی ندارد (هیچ منبع
   عمومی و مجازی برای قیمت غذا در ایران وجود ندارد)، پس
   «بودجه» تا زمان اتصال منبع قیمت مجاز روی پیشنهادها اعمال
   نمی‌شود و به کاربر اعلام می‌گردد. هیچ عدد ساختگی جایی از
   منطق وارد نمی‌شود.
   =========================================================== */

import { FOODS, PANTRY_ITEMS, MEAL_LABELS, WEIGHT_LABELS, type Food } from "./foods.js";
import type { Profile, Condition, FeedbackState, FridgeItem, GeoCoords, ScoredFood, PlanDay } from "./types.js";
import { ingredientMatches, isPantryIngredient, canonIngredient, normalizeText } from "./matching.js";

const ACTIVITY_FACTOR = { low: 1.3, medium: 1.5, high: 1.7 } as const;
const MEAL_SHARE = { breakfast: 0.25, lunch: 0.35, dinner: 0.3, snack: 0.1 } as const;

export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function toman(n: number): string {
  if (n === null || n === undefined || isNaN(n)) return "";
  return Number(n).toLocaleString("en-US") + " تومان";
}

/* ---------- تطبیق واژه با غذا ---------- */

export function termMatchesFood(food: Food, term: string): boolean {
  const words = (s: string) =>
    normalizeText(s)
      .split(/[\s،,.؟!؛;:()«»"]+/)
      .map((w) => w.replace(/[\u200c\s]/g, ""))
      .filter(Boolean);
  const t = normalizeText(term).replace(/[\u200c\s]/g, "");
  if (!t) return false;
  if (words(food.name).includes(t)) return true;
  if (words(food.cuisine).includes(t)) return true;
  if (food.allergens.some((a) => a.replace(/[\u200c\s]/g, "") === t)) return true;
  return food.ingredients.some(
    (ing) =>
      ing.replace(/[\u200c\s]/g, "") === t || words(ing).includes(t)
  );
}

/* ---------- نیاز تقریبی کالری (Mifflin–St Jeor) ---------- */

export function computeCalorieTarget(profile: Profile): {
  status: "ok" | "missing" | "minor" | "invalid";
  daily?: number;
  note?: string;
} {
  const age = Number(profile.age);
  const h = Number(profile.height);
  const w = Number(profile.weight);
  if (!age || !h || !w) return { status: "missing" };
  if (age < 18) return { status: "minor" };
  if (age > 90 || h < 120 || h > 220 || w < 30 || w > 250) return { status: "invalid" };

  const sexTerm = profile.gender === "male" ? 5 : profile.gender === "female" ? -161 : -78;
  const bmr = 10 * w + 6.25 * h - 5 * age + sexTerm;
  let daily = bmr * ((ACTIVITY_FACTOR as Record<string, number>)[profile.activity] || 1.4);

  const bmi = w / ((h / 100) * (h / 100));
  let note = "";
  if (profile.goal === "lose") {
    if (bmi < 18.5) {
      note = "با وزن فعلی‌ات، کم‌کردن کالری پیشنهاد نمی‌شود؛ عدد بالا برای حفظ وزن است.";
    } else {
      daily *= 0.85;
    }
  } else if (profile.goal === "gain") {
    daily *= 1.1;
  }

  const floor = profile.gender === "male" ? 1500 : profile.gender === "female" ? 1200 : 1350;
  daily = Math.round(Math.max(daily, floor) / 10) * 10;
  return { status: "ok", daily, note };
}

/* ---------- حذف‌های قطعی ---------- */

export function foodConflictsWithAllergies(food: Food, allergies: string[]): boolean {
  if (!allergies?.length) return false;
  return food.allergens.some((a) => allergies.includes(a));
}

export function foodConflictsWithDiet(food: Food, restrictions: string[]): boolean {
  if (!restrictions?.length) return false;
  for (const r of restrictions) {
    if (r === "گیاه‌خواری" && !food.diet.vegetarian) return true;
    if (r === "وگان" && !food.diet.vegan) return true;
    if (r === "بدون گلوتن" && !food.diet.glutenFree) return true;
    if (r === "بدون لبنیات" && !food.diet.dairyFree) return true;
    if (r === "کتو" && !food.diet.lowCarb) return true;
  }
  return false;
}

export function isDislikedFood(food: Food, dislikedFoods: string[], excludeToday: string[]): boolean {
  const all = [...(dislikedFoods || []), ...(excludeToday || [])];
  return all.some((d) => d && termMatchesFood(food, d));
}

export function isFavoriteFood(food: Food, favoriteFoods: string[]): boolean {
  if (!favoriteFoods?.length) return false;
  return favoriteFoods.some((f) => f && termMatchesFood(food, f));
}

/** دلیل حذف قطعی؛ اگر مشکلی نبود null */
export function hardExclusion(
  food: Food,
  profile: Profile,
  condition: Condition,
  feedback: FeedbackState
): string | null {
  if (foodConflictsWithAllergies(food, profile.allergies)) return "به‌دلیل آلرژی اعلام‌شده حذف شد";
  if (foodConflictsWithDiet(food, profile.dietRestrictions)) return "با محدودیت غذایی شما سازگار نیست";
  if (isDislikedFood(food, profile.dislikedFoods, condition?.excludeToday || []))
    return "در فهرست غذاهای نامطلوب شما بود";
  if (feedback.disliked.includes(food.id)) return "قبلاً گفته بودید این غذا را نمی‌خواهید";
  if (feedback.rejectedThisSession.includes(food.id)) return "در همین نوبت رد کرده بودید";
  return null;
}

/* ---------- امتیازدهی ---------- */

export function scoreFood(
  food: Food,
  profile: Profile,
  condition: Condition,
  feedback: FeedbackState
): ScoredFood {
  condition = condition || {};
  const reason = hardExclusion(food, profile, condition, feedback);
  if (reason) return { food, score: -1, raw: -1, factors: [reason], excluded: true, wantHit: false };

  const factors: string[] = [];
  let score = 50;
  let wantHit = false;

  // چیزی که کاربر صراحتاً خواسته («غذا با مرغ»)
  if (condition.wantTerms?.length) {
    const hits = condition.wantTerms.filter((t) => termMatchesFood(food, t));
    if (hits.length) {
      score += 24 + 6 * (hits.length - 1);
      wantHit = true;
      factors.push(`شامل «${hits.join("، ")}» است؛ همان‌که خواسته بودید`);
    } else {
      score -= 20;
    }
  }

  if (feedback.liked.includes(food.id)) {
    score += 8;
    factors.push("قبلاً آن را پسندیده بودید");
  }

  if (isFavoriteFood(food, profile.favoriteFoods)) {
    score += 20;
    factors.push("با علاقه‌مندی‌های غذایی شما هم‌خوانی دارد");
  }

  if (profile.dietRestrictions.includes("کم‌کربوهیدرات")) {
    if (food.diet.lowCarb) {
      score += 12;
      factors.push("با رژیم کم‌کربوهیدرات شما سازگار است");
    } else {
      score -= 15;
    }
  }

  // زمان
  if (condition.time) {
    if (food.prepTime <= condition.time) {
      score += 10;
      factors.push(`در حدود ${food.prepTime} دقیقه آماده می‌شود`);
    } else if (food.prepTime <= condition.time + 15) {
      score += 1;
    } else {
      score -= 12;
    }
  }

  // وعده
  if (condition.meal) {
    if (food.meals.includes(condition.meal as any)) {
      score += 12;
      factors.push(`برای ${MEAL_LABELS[condition.meal as keyof typeof MEAL_LABELS]} مناسب است`);
    } else {
      score -= 25;
    }
  }

  // سبکی/سنگینی
  if (condition.weightPref) {
    if (food.weight === condition.weightPref) {
      score += 10;
      factors.push(`سطح سیری‌آوری آن با درخواست شما (${WEIGHT_LABELS[condition.weightPref]}) یکی است`);
    } else if (
      (condition.weightPref === "light" && food.weight === "normal") ||
      (condition.weightPref === "normal" && food.weight !== "heavy") ||
      (condition.weightPref === "heavy" && food.weight === "normal")
    ) {
      score += 2;
    } else {
      score -= 8;
    }
  }

  // نوع غذا
  if (condition.cuisine) {
    if (food.cuisine.includes(condition.cuisine) || condition.cuisine.includes(food.cuisine)) {
      score += 10;
      factors.push(`از دسته‌ی غذایی ${food.cuisine} است که خواسته بودید`);
    }
  }

  // کالری
  const ct = computeCalorieTarget(profile);
  if (ct.status === "ok" && ct.daily) {
    const share = condition.meal ? MEAL_SHARE[condition.meal as keyof typeof MEAL_SHARE] || 0.3 : 0.3;
    const ratio = food.calories / (ct.daily * share);
    if (ratio >= 0.75 && ratio <= 1.25) {
      score += 10;
      factors.push("کالری‌اش با نیاز تقریبی شما برای این وعده هم‌خوانی دارد");
    } else if (ratio >= 0.5 && ratio <= 1.5) {
      score += 3;
    } else if (ratio > 1.5) {
      score -= 8;
    }
  } else if (profile.goal === "lose") {
    if (food.calories <= 350) {
      score += 10;
      factors.push("با هدف کاهش وزن شما هم‌راستاست (کالری پایین‌تر)");
    } else if (food.calories > 550) {
      score -= 10;
    }
  } else if (profile.goal === "gain") {
    if (food.calories >= 500) {
      score += 10;
      factors.push("با هدف افزایش وزن شما هم‌راستاست (کالری بالاتر)");
    } else if (food.calories < 300) {
      score -= 5;
    }
  }

  if (condition.preferHealthy) {
    if (food.calories <= 350 || food.diet.vegetarian) {
      score += 8;
      factors.push("گزینه‌ای سالم و سبک محسوب می‌شود");
    }
  }

  return { food, score: clamp(score, 0, 100), raw: score, factors, excluded: false, wantHit };
}

function daySeed(): number {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

function idHash(id: string, seed: number): number {
  let h = 0;
  const s = id + ":" + seed;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003;
  return h;
}

export interface RecommendationResult {
  results: ScoredFood[];
  /** بودجه ثبت شده ولی چون قیمت واقعی در دسترس نیست اعمال نشده است */
  budgetIgnored: boolean;
}

export function getRecommendations(
  profile: Profile,
  condition: Condition,
  feedback: FeedbackState,
  limit?: number
): RecommendationResult {
  const budgetSet = Boolean(condition.budget || profile.budget);
  const scored = FOODS.map((food) => ({ ...scoreFood(food, profile, condition, feedback) })).filter(
    (r) => !r.excluded
  );
  // رتبه‌بندی با امتیاز خام؛ برای تنوع، تساوی‌ها با هش روز جابه‌جا می‌شوند
  scored.sort(
    (a, b) => b.raw - a.raw || idHash(a.food.id, daySeed()) - idHash(b.food.id, daySeed())
  );
  return {
    results: limit ? scored.slice(0, limit) : scored,
    budgetIgnored: budgetSet,
  };
}

/* ---------- یخچال: تطبیق مواد ---------- */

export interface FridgeMatch {
  food: Food;
  usedIngredients: string[]; // ماده‌های یخچال که استفاده می‌شود
  missingIngredients: string[]; // ماده‌های ناقص (فقط در حالت missing)
}

export interface FridgeMatchResult {
  matches: FridgeMatch[]; // کامل قابل تهیه
  withMissing: FridgeMatch[]; // با حداکثر ۲ ماده‌ی کمبود
  hiddenByProfile: number;
  ignoredExpired: string[]; // مواد منقضی که حساب نشدند
}

export function computeFridgeMatches(
  profile: Profile,
  items: FridgeItem[],
  feedback: FeedbackState,
  now: Date = new Date()
): FridgeMatchResult {
  const today = now.toISOString().slice(0, 10);
  const ignoredExpired: string[] = [];
  const have = items
    .filter((i) => i.name && normalizeText(i.name).trim())
    .filter((i) => {
      if (i.expiry && i.expiry < today) {
        ignoredExpired.push(i.name);
        return false;
      }
      return true;
    });

  const matches: FridgeMatch[] = [];
  const withMissing: FridgeMatch[] = [];
  let hiddenByProfile = 0;

  if (have.length) {
    for (const food of FOODS) {
      const required = food.ingredients.filter((ing) => !isPantryIngredient(ing));
      if (!required.length) continue;

      const used: string[] = [];
      const missing: string[] = [];
      for (const ing of required) {
        const hit = have.find((it) => ingredientMatches(it.name, ing));
        if (hit) used.push(hit.name);
        else missing.push(ing);
      }

      if (missing.length === 0) {
        if (hardExclusion(food, profile, {}, feedback)) { hiddenByProfile += 1; continue; }
        matches.push({ food, usedIngredients: used, missingIngredients: [] });
      } else if (missing.length <= 2) {
        if (hardExclusion(food, profile, {}, feedback)) continue;
        withMissing.push({ food, usedIngredients: used, missingIngredients: missing });
      }
    }
  }

  matches.sort((a, b) => b.usedIngredients.length - a.usedIngredients.length);
  withMissing.sort((a, b) => b.usedIngredients.length - a.usedIngredients.length || a.missingIngredients.length - b.missingIngredients.length);

  return { matches, withMissing, hiddenByProfile, ignoredExpired: [...new Set(ignoredExpired)] };
}

/* ---------- برنامه‌ی هفتگی ---------- */

export const WEEK_DAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
export const PLAN_MEALS = [
  { key: "breakfast", label: "صبحانه", icon: "🌅" },
  { key: "lunch", label: "ناهار", icon: "☀️" },
  { key: "dinner", label: "شام", icon: "🌙" },
] as const;

export function foodById(id: string): Food | null {
  return FOODS.find((f) => f.id === id) || null;
}

function rankForMeal(profile: Profile, feedback: FeedbackState, meal: string, fridgeItems: FridgeItem[] = []): ScoredFood[] {
  return getRecommendations(profile, { meal, excludeToday: [], wantTerms: [] }, feedback).results
    .filter((r) => r.food.meals.includes(meal as any))
    .map((r) => ({ ...r, raw: r.raw + fridgeBonusFor(r.food, fridgeItems) }));
}

/* ---------- پاداش یخچال: غذاهایی که موادشان را دارید ---------- */

/** +8 اگر همه‌ی مواد غیرپایه در یخچال باشد، +4 اگر بیشتر از ۶۰٪ باشد، وگرنه ۰ */
export function fridgeBonusFor(food: Food, fridgeItems: FridgeItem[]): number {
  if (!fridgeItems?.length) return 0;
  const today = new Date().toISOString().slice(0, 10);
  const have = fridgeItems.filter((i) => i.name && (!i.expiry || i.expiry >= today));
  if (!have.length) return 0;
  const required = food.ingredients.filter((ing) => !isPantryIngredient(ing));
  if (!required.length) return 0;
  let hit = 0;
  for (const ing of required) {
    if (have.find((it) => ingredientMatches(it.name, ing))) hit += 1;
  }
  const ratio = hit / required.length;
  if (ratio === 1) return 8;
  if (ratio >= 0.6) return 4;
  return 0;
}

function pickForSlot(
  pool: ScoredFood[],
  usedCount: Record<string, number>,
  ctx: { prevCuisine: string; heavyToday: number },
  excludeId?: string
): Food | null {
  let best: Food | null = null;
  let bestVal = -Infinity;
  for (const r of pool) {
    if (r.food.id === excludeId) continue;
    let v = r.raw + (Math.random() * 10 - 5); // کمی تصادفی تا هر بار برنامه‌ی متفاوتی بیاید
    v -= (usedCount[r.food.id] || 0) * 40; // تکرار غذا در یک هفته
    if (ctx.prevCuisine && r.food.cuisine === ctx.prevCuisine) v -= 6;
    if (r.food.weight === "heavy" && ctx.heavyToday >= 1) v -= 12;
    if (v > bestVal) { bestVal = v; best = r.food; }
  }
  return best;
}

export function generateWeekPlan(profile: Profile, feedback: FeedbackState, fridgeItems: FridgeItem[] = []): PlanDay[] {
  const pools: Record<string, ScoredFood[]> = {};
  for (const m of PLAN_MEALS) pools[m.key] = rankForMeal(profile, feedback, m.key, fridgeItems);
  const usedCount: Record<string, number> = {};
  let prevCuisine = "";

  return WEEK_DAYS.map((day) => {
    const slots: Record<string, string | null> = {};
    const ctx = { prevCuisine, heavyToday: 0 };
    for (const m of PLAN_MEALS) {
      const food = pickForSlot(pools[m.key], usedCount, ctx);
      slots[m.key] = food ? food.id : null;
      if (food) {
        usedCount[food.id] = (usedCount[food.id] || 0) + 1;
        ctx.prevCuisine = food.cuisine;
        if (food.weight === "heavy") ctx.heavyToday += 1;
      }
    }
    prevCuisine = ctx.prevCuisine;
    return { day, slots };
  });
}

export function rerollSlot(
  plan: PlanDay[],
  profile: Profile,
  feedback: FeedbackState,
  dayIdx: number,
  mealKey: string,
  fridgeItems: FridgeItem[] = []
): void {
  const d = plan[dayIdx];
  if (!d) return;
  const usedCount: Record<string, number> = {};
  let heavyToday = 0;
  plan.forEach((dd, di) => {
    Object.entries(dd.slots).forEach(([mk, id]) => {
      if (!id || (di === dayIdx && mk === mealKey)) return;
      usedCount[id] = (usedCount[id] || 0) + 1;
      const f = foodById(id);
      if (di === dayIdx && f && f.weight === "heavy") heavyToday += 1;
    });
  });
  const food = pickForSlot(
    rankForMeal(profile, feedback, mealKey, fridgeItems),
    usedCount,
    { prevCuisine: "", heavyToday },
    d.slots[mealKey] || undefined
  );
  if (food) d.slots[mealKey] = food.id;
}

/* ---------- شفافیت برنامه: «بر اساس پروفایل شما» ---------- */

const GOAL_LABELS: Record<string, string> = {
  lose: "هدف: کاهش وزن",
  gain: "هدف: افزایش وزن",
  maintain: "هدف: حفظ وزن",
};

export interface PlannerProfileSummary {
  /** true یعنی پروفایل عملاً خالی است و برنامه فقط با قواعد عمومی ساخته شده */
  empty: boolean;
  chips: string[];
  /** چند غذا به‌خاطر آلرژی/محدودیت/نپسندیدنِ پروفایل از کل پایگاه حذف شدند */
  excludedCount: number;
  calorieDaily: number | null;
  fridgeCount: number;
  budget: number | null;
}

export function plannerProfileSummary(
  profile: Profile,
  feedback: FeedbackState,
  fridgeItems: FridgeItem[] = []
): PlannerProfileSummary {
  const chips: string[] = [];
  if (profile.allergies?.length) chips.push(`بدون: ${profile.allergies.join("، ")}`);
  if (profile.dietRestrictions?.length) chips.push(profile.dietRestrictions.join("، "));
  if (profile.dislikedFoods?.length) chips.push(`نمی‌خواهد: ${profile.dislikedFoods.join("، ")}`);
  if (profile.favoriteFoods?.length) chips.push(`علاقه‌مندی‌ها: ${profile.favoriteFoods.slice(0, 5).join("، ")}`);
  if (profile.goal) chips.push(GOAL_LABELS[profile.goal] || "");
  if (profile.budget) chips.push(`بودجه: ${toman(profile.budget)}`);

  const ct = computeCalorieTarget(profile);
  const excludedCount = FOODS.filter((f) => hardExclusion(f, profile, {}, feedback) !== null).length;

  return {
    empty: chips.length === 0,
    chips,
    excludedCount,
    calorieDaily: ct.status === "ok" ? ct.daily ?? null : null,
    fridgeCount: fridgeItems.length,
    budget: profile.budget || null,
  };
}

/** برچسب‌های دلیل برای یک وعده‌ی انتخاب‌شده‌ی برنامه (حداکثر ۳) — در رندر محاسبه می‌شود */
export function slotReasons(
  food: Food,
  profile: Profile,
  feedback: FeedbackState,
  fridgeItems: FridgeItem[],
  mealKey: string
): string[] {
  const tags: string[] = [];
  if (isFavoriteFood(food, profile.favoriteFoods)) tags.push("علاقه‌مندی شما");
  if (feedback.liked.includes(food.id)) tags.push("قبلاً پسندیدید");
  if (fridgeBonusFor(food, fridgeItems) === 8) tags.push("موادش در یخچال شماست");
  const ct = computeCalorieTarget(profile);
  if (ct.status === "ok" && ct.daily) {
    const share = MEAL_SHARE[mealKey as keyof typeof MEAL_SHARE] || 0.3;
    const ratio = food.calories / (ct.daily * share);
    if (ratio >= 0.75 && ratio <= 1.25) tags.push("کالری هم‌خوان با نیاز شما");
  } else if (profile.goal === "lose" && food.calories <= 350) {
    tags.push("کم‌کالری، هم‌راستا با هدف");
  } else if (profile.goal === "gain" && food.calories >= 500) {
    tags.push("پرکالری‌تر، هم‌راستا با هدف");
  }
  return tags.slice(0, 3);
}

export interface ShoppingItem {
  name: string;
  count: number;
}

export function buildShoppingList(plan: PlanDay[]): ShoppingItem[] {
  const map = new Map<string, ShoppingItem>();
  for (const d of plan) {
    for (const id of Object.values(d.slots)) {
      const food = id ? foodById(id) : null;
      if (!food) continue;
      for (const ing of food.ingredients) {
        if (isPantryIngredient(ing)) continue;
        const key = canonIngredient(ing);
        const entry = map.get(key) || { name: ing, count: 0 };
        entry.count += 1;
        map.set(key, entry);
      }
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name, "fa")
  );
}

/* ---------- ابزار جغرافیایی ---------- */

export function haversineM(a: GeoCoords, b: GeoCoords): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

export function formatDistance(m: number): string {
  if (m < 1000) return `${m} متر`;
  return `${(m / 1000).toFixed(1)} کیلومتر`;
}

export { MEAL_LABELS, WEIGHT_LABELS, PANTRY_ITEMS };
