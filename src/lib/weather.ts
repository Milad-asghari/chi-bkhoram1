/* ===========================================================
   آب‌وهوا — «چی بخورم؟»
   داده‌ی واقعی از Open-Meteo (رایگان، بدون کلید، مجاز).
   هیچ عدد ساختگی‌ای تولید نمی‌شود؛ اگر سرویس در دسترس نباشد
   بخش هوا به‌طور کامل مخفی می‌شود نه اینکه حدس زده شود.
   =========================================================== */

export type WeatherMood = "freezing" | "cold" | "mild" | "warm" | "hot";

export interface WeatherNow {
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKmh: number;
  code: number; // کد استاندارد WMO
  desc: string;
  emoji: string;
  mood: WeatherMood;
  rainy: boolean;
  snowy: boolean;
  source: string;
  fetchedAt: string;
}

/** توصیف کدهای استاندارد WMO (Open-Meteo) به فارسی */
export function wmoDescribe(code: number): { desc: string; emoji: string; rainy: boolean; snowy: boolean } {
  if (code === 0) return { desc: "صاف", emoji: "☀️", rainy: false, snowy: false };
  if (code === 1) return { desc: "عمدتاً صاف", emoji: "🌤️", rainy: false, snowy: false };
  if (code === 2) return { desc: "نیمه‌ابری", emoji: "⛅", rainy: false, snowy: false };
  if (code === 3) return { desc: "ابری", emoji: "☁️", rainy: false, snowy: false };
  if (code === 45 || code === 48) return { desc: "مه‌آلود", emoji: "🌫️", rainy: false, snowy: false };
  if (code >= 51 && code <= 57) return { desc: "نم‌نم باران", emoji: "🌦️", rainy: true, snowy: false };
  if (code >= 61 && code <= 67) return { desc: "بارانی", emoji: "🌧️", rainy: true, snowy: false };
  if (code >= 71 && code <= 77) return { desc: "برفی", emoji: "❄️", rainy: false, snowy: true };
  if (code >= 80 && code <= 82) return { desc: "رگبار باران", emoji: "🌧️", rainy: true, snowy: false };
  if (code === 85 || code === 86) return { desc: "رگبار برف", emoji: "🌨️", rainy: false, snowy: true };
  if (code >= 95 && code <= 99) return { desc: "رعد و برق", emoji: "⛈️", rainy: true, snowy: false };
  return { desc: "نامشخص", emoji: "🌡️", rainy: false, snowy: false };
}

export function weatherMoodOf(tempC: number): WeatherMood {
  if (tempC <= 3) return "freezing";
  if (tempC <= 12) return "cold";
  if (tempC <= 24) return "mild";
  if (tempC <= 30) return "warm";
  return "hot";
}

const WARM_RE = /آش|سوپ|خورش|آبگوشت|حلیم|پلو|کته|ماکارونی|خوراک|کوفته|ته‌چین/;
const COLD_RE = /سالاد|ماست|دسر|اسموتی|شربت/;

export interface WeatherBias {
  delta: number;
  reason: string;
}

/**
 * بایاس شفاف امتیاز بر اساس هوای واقعیِ الان.
 * فقط زمانی دلیل می‌دهد که اثر واقعی داشته باشد.
 */
export function weatherBias(
  food: { name: string; weight: string; calories: number; cuisine: string },
  wx: WeatherNow
): WeatherBias | null {
  const name = food.name || "";

  if (wx.mood === "cold" || wx.mood === "freezing") {
    if (WARM_RE.test(name)) {
      return { delta: 10, reason: `برای این هوای ${wx.tempC <= 3 ? "خیلی سرد" : "سرد"}، یک غذای گرم انرژی می‌دهد` };
    }
    if (COLD_RE.test(name)) {
      return { delta: -8, reason: "در این هوای سرد، غذای سرد کمتر به کار می‌آید" };
    }
    if (food.weight === "heavy") return { delta: 4, reason: "هوای سرد با وعده‌ی سیرکننده جور است" };
    return null;
  }

  if (wx.mood === "hot") {
    if (COLD_RE.test(name) || food.weight === "light") {
      return { delta: 10, reason: "در این هوای گرم، غذای سبک و خنک بهتر است" };
    }
    if (food.weight === "heavy" || WARM_RE.test(name)) {
      return { delta: -10, reason: "در این هوای گرم، غذای سنگین زیاد جور نیست" };
    }
    return null;
  }

  if (wx.rainy && WARM_RE.test(name)) {
    return { delta: 6, reason: `${wx.desc} با یک غذای گرم و دنگ جور درمی‌آید` };
  }

  return null;
}

/** اعمال بایاس روی نتیجه‌ی getRecommendations و مرتب‌سازی مجدد */
export function applyWeatherBias<T extends { food: any; raw: number; score: number; factors: string[]; excluded: boolean }>(
  entries: T[],
  wx: WeatherNow | null
): T[] {
  if (!wx) return entries;
  const out = entries.map((e) => {
    if (e.excluded) return e;
    const b = weatherBias(e.food, wx);
    if (!b) return e;
    return {
      ...e,
      raw: e.raw + b.delta,
      score: Math.max(0, Math.min(100, e.score + b.delta)),
      factors: [...e.factors, b.reason],
    };
  });
  out.sort((a, b) => b.raw - a.raw);
  return out;
}
