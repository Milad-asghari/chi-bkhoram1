/* ===========================================================
   تقویم شمسی — بدون کتابخانه‌ی بیرونی، با Intl استاندارد
   (تقویم رسمی ایران: هجری شمسی / Persian calendar)
   =========================================================== */

export type Season = "spring" | "summer" | "autumn" | "winter";

export interface JalaliDate {
  year: number;
  month: number; // ۱..۱۲
  day: number; // ۱..۳۱
  monthName: string;
  weekdayFa: string; // شنبه..جمعه
  isFriday: boolean;
  season: Season;
  seasonFa: string;
  seasonEmoji: string;
}

const JALALI_MONTHS = [
  "فروردین", "اردیبهشت", "خرداد",
  "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر",
  "دی", "بهمن", "اسفند",
];

const SEASONS: Record<Season, { fa: string; emoji: string }> = {
  spring: { fa: "بهار", emoji: "🌸" },
  summer: { fa: "تابستان", emoji: "☀️" },
  autumn: { fa: "پاییز", emoji: "🍂" },
  winter: { fa: "زمستان", emoji: "❄️" },
};

export function seasonOf(month: number): Season {
  if (month <= 3) return "spring";
  if (month <= 6) return "summer";
  if (month <= 9) return "autumn";
  return "winter";
}

/** تاریخ امروز به تقویم هجری شمسی */
export function getJalali(date: Date = new Date()): JalaliDate {
  let year = 0, month = 1, day = 1;
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-persian", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).formatToParts(date);
    for (const p of parts) {
      if (p.type === "year") year = parseInt(p.value.replace(/\D/g, ""), 10) || 0;
      else if (p.type === "month") month = parseInt(p.value.replace(/\D/g, ""), 10) || 1;
      else if (p.type === "day") day = parseInt(p.value.replace(/\D/g, ""), 10) || 1;
    }
  } catch {
    /* Intl پشتیبانی نمی‌کند — مقادیر پیش‌فرض می‌ماند */
  }

  let weekdayFa = "";
  try {
    weekdayFa = new Intl.DateTimeFormat("fa", { weekday: "long" }).format(date);
  } catch {
    weekdayFa = "";
  }

  const season = seasonOf(month);
  return {
    year,
    month,
    day,
    monthName: JALALI_MONTHS[month - 1] || "",
    weekdayFa,
    isFriday: weekdayFa === "جمعه" || date.getDay() === 5,
    season,
    seasonFa: SEASONS[season].fa,
    seasonEmoji: SEASONS[season].emoji,
  };
}

/** «۷ دی ۱۴۰۵» با اعداد فارسی جداگانه فرمت می‌شود؛ اینجا اعداد لاتین برمی‌گردد */
export function jalaliLabel(j: JalaliDate): string {
  return `${j.day} ${j.monthName} ${j.year}`;
}
