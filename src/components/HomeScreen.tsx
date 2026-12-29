"use client";

import { useMemo } from "react";
import {
  UtensilsCrossed,
  Zap,
  Users,
  Refrigerator,
  CalendarDays,
  User,
  MapPin,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import type { AppLocation } from "@/lib/types";
import type { WeatherNow } from "@/lib/weather";
import { getJalali } from "@/lib/jalali";
import { occasionFor, SEASON_FOOD_HINT } from "@/lib/occasions";
import { faNum } from "./FoodCard";

interface Props {
  fridgeCount: number;
  hasProfile: boolean;
  location: AppLocation | null;
  weather: WeatherNow | null;
  onGoto: (screen: string) => void;
  onFindRestaurants: () => void;
  onOpenAssistant: () => void;
}

export function HomeScreen({
  fridgeCount,
  hasProfile,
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
      {/* بنر تاریخ و آب‌وهوای زنده */}
      <div className={`home-info-row ${weather ? "has-weather" : ""}`}>
        <div className="date-banner">
          <div className="date-banner-main">
            <span className="date-emoji" aria-hidden="true">{today.seasonEmoji}</span>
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

        {weather && (
          <div className="weather-banner">
            <span className="weather-emoji" aria-hidden="true">{weather.emoji}</span>
            <div className="weather-text">
              <strong>
                هوا: {weather.desc}، حدود {faNum(weather.tempC)}°
                {weather.feelsLikeC !== weather.tempC
                  ? ` (احساسی ~${faNum(weather.feelsLikeC)}°)`
                  : ""}
              </strong>
              <small>
                {weather.mood === "hot"
                  ? "پیشنهادها به سمت غذاهای سبک و خنک می‌رود."
                  : weather.mood === "cold" || weather.mood === "freezing"
                    ? "پیشنهادها به سمت غذاهای گرم و سیرکننده می‌رود."
                    : weather.rainy
                      ? "هوای بارانی؛ یک غذای گرم حسابی می‌چسبد."
                      : "هوای معتدل؛ هر انتخابی جور درمی‌آید."}
              </small>
            </div>
          </div>
        )}
      </div>

      {/* کارت اصلی با پس‌زمینه‌ی سرامیک فیروزه‌ای و زعفران */}
      <div className="hero-card">
        <img
          src="/images/hero-persian.jpg"
          alt=""
          aria-hidden="true"
          className="hero-bg-img"
        />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="hero-content">
          <p className="hero-eyebrow">گرسنه‌اید و نمی‌دونید چی بخورید؟</p>
          <h2>الان چی بخورم؟</h2>
          <p className="hero-sub">
            در چند ثانیه بر اساس شرایط فعلی، مواد یخچال و سلیقه‌تون بهترین پیشنهادها را بگیرید یا
            رستوران‌های واقعی نزدیک را روی نقشه پیدا کنید.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn-hero-primary" onClick={() => onGoto("condition")}>
              <span>شروع کنید</span>
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <button type="button" className="btn-hero-ghost" onClick={onOpenAssistant}>
              <Sparkles size={15} aria-hidden="true" />
              <span>دستیار هوشمند</span>
            </button>
          </div>
        </div>
      </div>

      {/* میان‌برهای اصلی */}
      <div className="home-grid">
        <button type="button" className="home-tile" onClick={() => onGoto("condition")}>
          <span className="tile-icon-box tone-teal">
            <UtensilsCrossed size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="tile-label">غذای امروز</span>
        </button>
        <button type="button" className="home-tile" onClick={() => onGoto("quick")}>
          <span className="tile-icon-box tone-saffron">
            <Zap size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="tile-label">انتخاب سریع</span>
        </button>
        <button type="button" className="home-tile" onClick={() => onGoto("gathering")}>
          <span className="tile-icon-box tone-pomegranate">
            <Users size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="tile-label">حالت دورهمی</span>
        </button>
        <button type="button" className="home-tile" onClick={() => onGoto("fridge")}>
          <span className="tile-icon-box tone-sky">
            <Refrigerator size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="tile-label">
            یخچال من{fridgeCount ? ` (${faNum(fridgeCount)})` : ""}
          </span>
        </button>
        <button type="button" className="home-tile" onClick={() => onGoto("planner")}>
          <span className="tile-icon-box tone-sage">
            <CalendarDays size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="tile-label">برنامه‌ی هفته</span>
        </button>
        <button type="button" className="home-tile" onClick={() => onGoto("profile")}>
          <span className="tile-icon-box tone-warm">
            <User size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="tile-label">پروفایل{hasProfile ? " ✓" : ""}</span>
        </button>
        <button type="button" className="home-tile" onClick={onFindRestaurants}>
          <span className="tile-icon-box tone-teal">
            <MapPin size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="tile-label">رستوران‌های نزدیک</span>
        </button>
        <button type="button" className="home-tile home-tile-ai" onClick={onOpenAssistant}>
          <span className="tile-icon-box tone-saffron">
            <Sparkles size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="tile-label">پرسش از دستیار</span>
        </button>
      </div>

      <p className="disclaimer">
        <MapPin size={13} aria-hidden="true" className="inline-icon" />{" "}
        {location
          ? `موقعیت انتخابی: ${location.label}`
          : "موقعیت انتخاب نشده — برای رستوران‌های نزدیک، موقعیت را با GPS یا دستی ثبت کنید."}
        <br />
        این برنامه جایگزین توصیه‌ی پزشک یا متخصص تغذیه نیست و فقط برای کمک به انتخاب سریع غذاست.
      </p>
    </section>
  );
}
