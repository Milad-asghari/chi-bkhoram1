/* ===========================================================
   حالت دورهمی — «چی بخورم؟»
   منوی دورهمی بر اساس موقعیت (شب فیلم، فوتبال، مهمونی...)
   و تعداد نفرات؛ همه‌ی پیشنهادها از پایگاه غذای واقعی برنامه
   و حذف‌های قطعی پروفایل (آلرژی/رژیم) مثل بقیه‌ی برنامه اعمال
   می‌شود. هیچ قیمت یا مقدار ساختگی تولید نمی‌شود.

   تنوع: هر بار ساختِ برد، ترکیب تازه است —
   ۱) seed پیش‌فرض تصادفی است (نه مبتنی بر تاریخ روز)؛
   ۲) برای هر جایگاه، از میان ۵ کاندیدای برتر یکی به‌صورت
      وزنی و تصادفی انتخاب می‌شود؛
   ۳) استخر هر نقش پهن است (بر اساس ساختار غذا، نه regex
      باریک) و کلیدواژه‌ی موقعیت فقط امتیاز مثبت می‌دهد.
   =========================================================== */

import { FOODS, type Food } from "./foods.js";
import type { Profile, FeedbackState, PlanDay } from "./types.js";
import { hardExclusion, isFavoriteFood, buildShoppingList, type ShoppingItem } from "./scoring.js";

export type GatheringRole = "main" | "snack" | "sweet" | "fresh" | "portable";

export const ROLE_LABELS: Record<GatheringRole, string> = {
  main: "غذا",
  snack: "خوراکی",
  sweet: "شیرینی و دسر",
  fresh: "سبک و تازه",
  portable: "قابل‌حمل",
};

/** ترتیب و عنوان بخش‌ها در نمایش برد */
export const ROLE_SECTIONS: { role: GatheringRole; title: string; emoji: string }[] = [
  { role: "main", title: "غذاها", emoji: "🍽️" },
  { role: "snack", title: "خوراکی‌ها و تنقلات", emoji: "🥨" },
  { role: "sweet", title: "شیرینی و دسرها", emoji: "🍰" },
  { role: "fresh", title: "سبک و تازه", emoji: "🥗" },
  { role: "portable", title: "قابل‌حمل برای بیرون", emoji: "🥡" },
];

export interface GatheringSlotRule {
  role: GatheringRole;
  count: number;
  /** کلیدواژه‌های مطلوب این موقعیت — فقط امتیاز مثبت می‌دهد، حذف نمی‌کند */
  prefer?: RegExp;
}

export interface GatheringOccasion {
  id: string;
  title: string;
  emoji: string;
  blurb: string;
  slots: GatheringSlotRule[];
}

/* ---------- تشخیص شیرینی/دسر (پهن، مبتنی بر نام و مواد واقعی) ---------- */

const SWEET_NAME =
  /شیر برنج|فرنی|حلیم|حلوا|دسر|بستنی|ژله|کیک|مسقطی|شله|اسموتی|موز و ماست|موز و شیر|سالاد میوه|خرما/;

export function isSweetFood(f: Food): boolean {
  if (SWEET_NAME.test(f.name)) return true;
  return (
    f.meals.includes("snack") &&
    f.cuisine.includes("ایرانی") &&
    f.calories <= 420 &&
    /شیر|عسل|توت|خرما/.test(f.ingredients.join("،"))
  );
}

/* ---------- استخر پهن هر نقش (ساختاری، نه باریک) ---------- */

const POOL_CACHE = new Map<GatheringRole, Set<string>>();

function rolePoolIds(role: GatheringRole): Set<string> {
  const cached = POOL_CACHE.get(role);
  if (cached) return cached;
  const ids = new Set(rolePool(role).map((f) => f.id));
  POOL_CACHE.set(role, ids);
  return ids;
}

function rolePool(role: GatheringRole): Food[] {
  switch (role) {
    case "main":
      // غذای اصلی حسابی: ناهار یا شام، نه خیلی سبک
      return FOODS.filter(
        (f) =>
          (f.meals.includes("dinner") || f.meals.includes("lunch")) &&
          f.weight !== "light" &&
          !isSweetFood(f)
      );
    case "snack":
      // خوراکی نشست‌وبرخاست: هر میان‌وعده‌ی غیرِ شیرینی با کالری معقول
      return FOODS.filter(
        (f) => f.meals.includes("snack") && f.calories <= 460 && !isSweetFood(f)
      );
    case "sweet":
      return FOODS.filter(isSweetFood);
    case "fresh":
      // سبک و تازه: سالادها و ماست‌ها و خوراکی‌های خیلی سبک
      return FOODS.filter(
        (f) =>
          f.cuisine.includes("سالاد") ||
          /سالاد|ماست/.test(f.name) ||
          (f.meals.includes("snack") && f.calories <= 220 && !isSweetFood(f))
      );
    case "portable":
      // قابل‌حمل: ساندویچ و خوراکی‌های با دست برداشته‌شونده
      return FOODS.filter((f) => {
        const n = f.name;
        if (/ساندویچ|ناگت|کتلت|کوکو|آجیل|خرما|تست|پاپ‌کورن|چیپس|ذرت|سوخاری/.test(n)) return true;
        return (
          f.meals.includes("snack") &&
          f.prepTime <= 15 &&
          f.calories <= 420 &&
          !/سالاد|ماست|اسموتی/.test(n) &&
          !isSweetFood(f)
        );
      });
  }
}

/* ---------- موقعیت‌های دورهمی ---------- */

const OCCASIONS: GatheringOccasion[] = [
  {
    id: "movie",
    title: "شب فیلم و سریال",
    emoji: "🎬",
    blurb: "چیزی که با تماشا جور باشد و لازم نباشد سر از تخت بلند کنید.",
    slots: [
      { role: "snack", count: 2, prefer: /پاپ‌کورن|چیپس|ذرت|سوخاری|ناگت|ماست|پنیر/ },
      { role: "main", count: 1, prefer: /پیتزا|برگر|ماکارونی|سوخاری|ساندویچ/ },
      { role: "sweet", count: 1 },
    ],
  },
  {
    id: "tea",
    title: "دورهمی چای و گپ",
    emoji: "☕",
    blurb: "میز چای؛ خوراکی‌های سبک که با دست برداشته شود.",
    slots: [
      { role: "sweet", count: 2, prefer: /شیر برنج|فرنی|حلوا|مسقطی|کیک|خرما|بستنی/ },
      { role: "snack", count: 1, prefer: /پنیر|گردو|تست|نان|خرما/ },
      { role: "fresh", count: 1 },
    ],
  },
  {
    id: "football",
    title: "تماشای فوتبال",
    emoji: "⚽",
    blurb: "هیجان بالا، گرسنگی هم بالا! خوراکی فراوان با یک غذای حسابی.",
    slots: [
      { role: "snack", count: 3, prefer: /پاپ‌کورن|چیپس|ذرت|سوخاری|ناگت|الویه|ماکارونی|آجیل/ },
      { role: "main", count: 1, prefer: /پیتزا|برگر|ماکارونی|کباب|سوخاری/ },
    ],
  },
  {
    id: "family",
    title: "مهمونی خانوادگی",
    emoji: "🫒",
    blurb: "سفره‌ی ایرانی دنگ‌ومدرج: غذای اصلی حسابی، کنارش سبک و تازه.",
    slots: [
      { role: "main", count: 2, prefer: /پلو|خورشت|کباب|دلمه|ته‌چین|کوفته/ },
      { role: "fresh", count: 1 },
      { role: "snack", count: 1, prefer: /الویه|ماکارونی|زیتون|آجیل/ },
      { role: "sweet", count: 1, prefer: /شله‌زرد|حلوا|شیر برنج|کیک|مسقطی/ },
    ],
  },
  {
    id: "picnic",
    title: "پیک‌نیک و سفر",
    emoji: "🧺",
    blurb: "هرچیز که با دست برداشته شود و در راه خراب نشود.",
    slots: [
      { role: "portable", count: 2, prefer: /ساندویچ|کتلت|کوکو|تست/ },
      { role: "snack", count: 1, prefer: /آجیل|چیپس|ذرت|الویه/ },
      { role: "sweet", count: 1, prefer: /خرما|مسقطی|کیک/ },
    ],
  },
  {
    id: "latenight",
    title: "شب درس و کار",
    emoji: "🌙",
    blurb: "کم‌دردسر، سریع و سبک — بدون سنگینی که خواب‌آلودتان کند.",
    slots: [
      { role: "main", count: 1, prefer: /املت|سوپ|ماکارونی|خوراک/ },
      { role: "snack", count: 1, prefer: /تست|پنیر|نان|ذرت|ماست/ },
      { role: "sweet", count: 1, prefer: /فرنی|شیر برنج|اسموتی|موز/ },
    ],
  },
];

export const GATHERING_OCCASIONS = OCCASIONS;

export interface GatheringEntry {
  food: Food;
  role: GatheringRole;
  reason: string;
}

export interface GatheringBoard {
  occasion: GatheringOccasion;
  people: number;
  entries: GatheringEntry[];
  note: string;
  shopping: ShoppingItem[];
}

/* ---------- امتیازدهی و انتخاب وزنی ---------- */

function hashStr(k: string): number {
  let h = 0;
  for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 100003;
  return h;
}

function pickForRule(
  rule: GatheringSlotRule,
  profile: Profile,
  feedback: FeedbackState,
  seed: number,
  usedIds: Set<string>
): { food: Food; reason: string } | null {
  const pool = FOODS.filter(
    (f) => !usedIds.has(f.id) && hardExclusion(f, profile, {}, feedback) === null
  );
  const inRole = rolePoolIds(rule.role);
  let candidates = pool.filter((f) => inRole.has(f.id));
  if (!candidates.length) {
    // استخر پهن‌شده‌ی اضطراری: اگر حتی نقش هم خالی بود، از همه‌ی خوراکی‌های مجاز
    candidates = pool.filter((f) => f.meals.includes("snack") || f.meals.includes("dinner"));
  }
  if (!candidates.length) return null;

  const scored = candidates.map((f) => {
    let s = 10;
    const reasons: string[] = [];
    if (isFavoriteFood(f, profile.favoriteFoods)) { s += 8; reasons.push("از علاقه‌مندی‌های شما"); }
    if (feedback.liked.includes(f.id)) { s += 5; reasons.push("قبلاً پسندیده بودید"); }
    if (rule.prefer && rule.prefer.test(f.name + "،" + f.ingredients.join("،"))) {
      s += 9;
      reasons.push("جورِ این دورهمی");
    }
    // مؤلفه‌ی تنوع قوی: با هر seed جدید، رتبه‌ها واقعاً به‌هم می‌ریزند
    s += hashStr(f.id + ":" + seed) % 15;
    return { f, s, reasons };
  });

  scored.sort((a, b) => b.s - a.s);

  // از میان ۵ کاندیدای برتر، وزنی و تصادفی انتخاب کن (نه همیشه نفر اول)
  const top = scored.slice(0, Math.min(5, scored.length));
  const weights = top.map((_, i) => top.length - i); // ۵،۴،۳،۲،۱
  const total = weights.reduce((a, b) => a + b, 0);
  let r = hashStr("pick:" + seed + ":" + rule.role + ":" + (usedIds.size || 0)) % total;
  let chosen = top[top.length - 1];
  for (let i = 0; i < top.length; i++) {
    r -= weights[i];
    if (r < 0) { chosen = top[i]; break; }
  }
  return { food: chosen.f, reason: chosen.reasons[0] || ROLE_LABELS[rule.role] };
}

/**
 * seed: هر عدد دلخواه — با هر seed، ترکیب تازه می‌شود.
 * اگر داده نشود، تصادفی ساخته می‌شود (هر بار تازه).
 */
export function buildGatheringBoard(
  occasionId: string,
  people: number,
  profile: Profile,
  feedback: FeedbackState,
  seed: number = Math.floor(Math.random() * 1_000_000_000)
): GatheringBoard | null {
  const occ = OCCASIONS.find((o) => o.id === occasionId) || OCCASIONS[0];
  const entries: GatheringEntry[] = [];
  const usedIds = new Set<string>();

  for (const rule of occ.slots) {
    for (let i = 0; i < rule.count; i++) {
      const pick = pickForRule(rule, profile, feedback, seed + i * 101 + hashStr(rule.role) * 7, usedIds);
      if (pick) {
        usedIds.add(pick.food.id);
        entries.push({ food: pick.food, role: rule.role, reason: pick.reason });
      }
    }
  }
  if (!entries.length) return null;

  // لیست خرید واقعی از همین پیشنهادها (مواد پایه مثل نمک و روغن حساب نمی‌شود)
  const pseudoPlan: PlanDay[] = [
    {
      day: "دورهمی",
      slots: Object.fromEntries(entries.map((e, i) => [`s${i}`, e.food.id])),
    },
  ];

  return {
    occasion: occ,
    people,
    entries,
    note:
      "برای هر نفر حدود یک وعده‌ی معمولی در نظر بگیرید و اگر میهمان‌ها بیشتر شدند، از همان غذاها مقدار بیشتری آماده کنید. " +
      "قیمت‌ها عمداً نمایش داده نمی‌شوند چون هنوز منبع رسمی و مجاز قیمت در دسترس نیست. " +
      "هر بار دکمه‌ی «پیشنهاد تازه» ترکیب تازه‌ای از غذا، خوراکی و دسر می‌سازد.",
    shopping: buildShoppingList(pseudoPlan),
  };
}
