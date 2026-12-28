/* ===========================================================
   مناسبت‌های روز — «چی بخورم؟»
   فقط مناسبت‌های قطعی و شناخته‌شده (تقویم شمسی ثابت یا
   معادل میلادی شناخته‌شده). مناسبت قمری/متغیر عمداً
   وارد نشده تا چیزی حدسی یا نادرست نمایش داده نشود.
   =========================================================== */

import { FOODS, type Food } from "./foods.js";
import type { Profile, FeedbackState } from "./types.js";
import { hardExclusion, isFavoriteFood } from "./scoring.js";
import type { JalaliDate, Season } from "./jalali.js";

export interface DayOccasion {
  id: string;
  title: string;
  emoji: string;
  blurb: string;
  /** اولویت‌های غذایی این مناسبت — فقط از پایگاه غذای واقعی برنامه */
  prefer: {
    nameRegex?: RegExp[];
    cuisines?: string[];
    weight?: "light" | "normal" | "heavy";
    meals?: Food["meals"];
  };
}

/** شب یلدا — ۲۰ و ۲۱ دسامبر میلادی (معادل شناخته‌شده‌ی رسمی) */
function isYalda(date: Date): boolean {
  const m = date.getMonth(); // 0-based
  const d = date.getDate();
  return m === 11 && (d === 20 || d === 21);
}

export function occasionFor(j: JalaliDate, gregorian: Date): DayOccasion | null {
  if (j.month === 1 && j.day <= 4) {
    return {
      id: "nowruz",
      title: "نوروز",
      emoji: "🌷",
      blurb: "ایام نوروز و مهمونی‌های عید — میز پذیرایی با خوراکی‌های سبک و شیرینی خانگی جور است.",
      prefer: { meals: ["snack"], weight: "light" },
    };
  }
  if (j.month === 1 && j.day === 13) {
    return {
      id: "sizdahbedar",
      title: "روز طبیعت",
      emoji: "🌳",
      blurb: "سیزده‌بدر! برای پیک‌نیک، غذاهای قابل‌حمل و سبک بهترین‌اند.",
      prefer: { nameRegex: [/ساندویچ/, /سالاد/], meals: ["lunch", "snack"], weight: "light" },
    };
  }
  if (isYalda(gregorian)) {
    return {
      id: "yalda",
      title: "شب یلدا",
      emoji: "🍉",
      blurb: "طولانی‌ترین شب سال با خانواده — یک شام دنگِ گرم و کنارش خوراکی نشست‌و‌برخاست.",
      prefer: { weight: "heavy", meals: ["dinner"] },
    };
  }
  if (j.isFriday) {
    return {
      id: "friday",
      title: "جمعه، روز خانواده",
      emoji: "🫶",
      blurb: "جمعه‌ها سفره‌ی خانوادگی‌تر است؛ غذای دنگ و خانه‌ای امروز جور دیگر است.",
      prefer: { weight: "heavy", meals: ["lunch"] },
    };
  }
  return null;
}

/** حال‌وهوای غذایی فصل — بدون ادعای مناسبت، فقط هوا و فصل */
export const SEASON_FOOD_HINT: Record<Season, string> = {
  spring: "روزهای بهار، غذاهای تازه‌ی سبک‌تر لذت‌بخش‌ترند.",
  summer: "روزهای گرم تابستان، سبک‌ها بیشتر جواب می‌دهند.",
  autumn: "پاییز که سرد می‌شود، دلم غذای گرم می‌خواهد.",
  winter: "زمستان وقت غذاهای گرم و سیرکننده است.",
};

export interface OccasionPick {
  food: Food;
  reason: string;
}

/**
 * ۳ پیشنهاد واقعی از پایگاه برنامه برای این روز؛
 * آلرژی/رژیم/نپسندیدن‌های پروفایل مثل بقیه‌ی برنامه حذف قطعی‌اند.
 */
export function occasionPicks(
  occ: DayOccasion | null,
  j: JalaliDate,
  profile: Profile,
  feedback: FeedbackState
): OccasionPick[] {
  const prefs = occ?.prefer || {};

  // نکته‌ی فصلی: زمستان → گرم‌ها، تابستان → سبک‌ها
  const winterWarm = j.season === "winter";
  const summerLight = j.season === "summer";

  const scored = FOODS.filter((f) => hardExclusion(f, profile, {}, feedback) === null).map((f) => {
    let s = 0;
    const reasons: string[] = [];

    if (prefs.nameRegex?.some((r) => r.test(f.name))) { s += 14; reasons.push("با حال‌وهوای این روز جور است"); }
    if (prefs.cuisines?.some((c) => f.cuisine.includes(c))) { s += 10; reasons.push(`از دسته‌ی ${f.cuisine}`); }
    if (prefs.weight && f.weight === prefs.weight) { s += 10; reasons.push(prefs.weight === "heavy" ? "غذای دنگِ مناسب مهمونی" : "سبک و مناسب این روز"); }
    if (prefs.meals?.length && prefs.meals.some((m) => f.meals.includes(m))) s += 6;

    if (winterWarm && /آش|سوپ|خورش|آبگوشت|حلیم|پلو/.test(f.name)) { s += 8; reasons.push("برای روزهای سرد سال"); }
    if (summerLight && (f.weight === "light" || /سالاد|ماست/.test(f.name))) { s += 8; reasons.push("برای روزهای گرم سال"); }

    if (isFavoriteFood(f, profile.favoriteFoods)) { s += 8; reasons.push("از علاقه‌مندی‌های شما"); }
    if (feedback.liked.includes(f.id)) { s += 5; reasons.push("قبلاً پسندیده بودید"); }

    // کمی تنوع روزانه
    s += ((f.id.charCodeAt(0) * 31 + j.day * 7 + j.month * 13) % 11) - 5;

    return { food: f, s, reasons };
  });

  scored.sort((a, b) => b.s - a.s);
  return scored
    .filter((x) => x.s > 0)
    .slice(0, 3)
    .map((x) => ({ food: x.food, reason: x.reasons[0] || "پیشنهاد امروز" }));
}
