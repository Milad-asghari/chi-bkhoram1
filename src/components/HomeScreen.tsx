"use client";

import { useMemo } from "react";
import type { AppLocation } from "@/lib/types";
import type { WeatherNow } from "@/lib/weather";
import { getJalali, jalaliLabel } from "@/lib/jalali";
import { occasionFor, SEASON_FOOD_HINT } from "@/lib/occasions";
import { faNum } from "./FoodCard";

interface Props {
  fridgeCount: number;
  hasProfile: boolean;
  aiEnabled: boolean;
  location: AppLocation | null;
  weather: WeatherNow | null;
  onGoto: (screen: string) => void;
  onFindRestaurants: () => void;
  onOpenAssistant: () => void;
}

export function HomeScreen({
  fridgeCount,
  hasProfile,
  aiEnabled,
  location,
  weather,
  onGoto,
  onFindRestaurants,
  onOpenAssistant,
}: Props) {
  const today = useMemo(() => getJalali(), []);
  const occasion = useMemo(() => occasionFor(today, new Date()), [today]);

  return (
    <section id="screen-home" className="screen active" aria-label="خانه">
      {/* تاریخ و مناسبت امروز — تقویم شمسی واقعی */}
      <div className="date-banner">
        <div className="date-banner-main">
          <span className="date-emoji">{today.seasonEmoji}</span>
          <div>
            <strong>
              امروز {today.weekdayFa}، {faNum(today.day)} {today.monthName} {faNum(today.year)}
            </strong>
            <small>
              فصل {today.seasonFa} — {SEASON_FOOD_HINT[today.season]}
            </small>
          </div>
        </div>
        {occasion && (
          <div className="occasion-chip">
            <b>{occasion.emoji} {occasion.title}</b>
            <span>{occasion.blurb}</span>
          </div>
        )}
      </div>

      {/* آب‌وهوای واقعی — فقط وقتی موقعیت و سرویس در دسترس باشد */}
      {weather && (
        <div className="weather-banner">
          <span className="weather-emoji" aria-hidden="true">{weather.emoji}</span>
          <div className="weather-text">
            <strong>
              هوا: {weather.desc}، حدود {faNum(weather.tempC)}°
              {weather.feelsLikeC !== weather.tempC ? ` (دمای احساسی ~${faNum(weather.feelsLikeC)}°)` : ""}
            </strong>
            <small>
              {weather.mood === "hot"
                ? "پیشنهادهای امروز به سمت غذاهای سبک و خنک می‌رود."
                : weather.mood === "cold" || weather.mood === "freezing"
                  ? "پیشنهادهای امروز به سمت غذاهای گرم و سیرکننده می‌رود."
                  : weather.rainy
                    ? "هوای بارانی؛ یک غذای گرم و دنگ جور درمی‌آید."
                    : "هوای معتدل؛ هر غذا جور درمی‌آید."}
            </small>
            <small className="attr-line">منبع: {weather.source} — داده‌ی زنده‌ی هواشناسی</small>
          </div>
        </div>
      )}

      <div className="hero-card">
        <div className="hero-pattern" aria-hidden="true"></div>
        <p className="hero-eyebrow">گرسنه‌اید و نمی‌دونید چی بخورید؟</p>
        <h2>الان چی بخورم؟</h2>
        <p className="hero-sub">
          در چند ثانیه، بر اساس شرایط الان‌تون، مواد یخچال و سلیقه‌تون چند پیشنهاد بگیرید؛ بعد
          رستوران واقعی نزدیک خودتون رو از OpenStreetMap پیدا کنید.
        </p>
        <button className="btn-primary" onClick={() => onGoto("condition")}>شروع کنید ←</button>
      </div>

      <div className="home-grid">
        <button className="home-tile" onClick={() => onGoto("condition")}>
          <span className="tile-icon">🍽️</span>
          <span>غذای امروز</span>
        </button>
        <button className="home-tile" onClick={() => onGoto("quick")}>
          <span className="tile-icon">⚡</span>
          <span>انتخاب سریع</span>
        </button>
        <button className="home-tile" onClick={() => onGoto("gathering")}>
          <span className="tile-icon">🎉</span>
          <span>حالت دورهمی</span>
        </button>
        <button className="home-tile" onClick={() => onGoto("fridge")}>
          <span className="tile-icon">🧊</span>
          <span>یخچال من{fridgeCount ? ` (${faNum(fridgeCount)})` : ""}</span>
        </button>
        <button className="home-tile" onClick={() => onGoto("planner")}>
          <span className="tile-icon">📅</span>
          <span>برنامه‌ی هفته</span>
        </button>
        <button className="home-tile" onClick={() => onGoto("profile")}>
          <span className="tile-icon">👤</span>
          <span>پروفایل{hasProfile ? " ✓" : ""}</span>
        </button>
        <button className="home-tile" onClick={onFindRestaurants}>
          <span className="tile-icon">🍴</span>
          <span>رستوران‌های نزدیک</span>
        </button>
      </div>

      <button className="btn-secondary" style={{ marginTop: 14 }} onClick={onOpenAssistant}>
        بپرس از دستیار هوشمند {aiEnabled ? "(GapGPT)" : "(نیاز به GAPGPT_API_KEY روی سرور)"}
      </button>

      <p className="disclaimer">
        {location ? `📍 موقعیت انتخابی: ${location.label}` : "📍 موقعیت انتخاب نشده — برای رستوران‌های نزدیک، موقعیت را با GPS یا دستی ثبت کنید."}
        <br />
        این برنامه جایگزین توصیه‌ی پزشک یا متخصص تغذیه نیست و فقط برای کمک به انتخاب سریع غذاست.
      </p>
    </section>
  );
}
