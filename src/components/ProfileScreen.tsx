"use client";

import { useState } from "react";
import type { Profile, AppLocation } from "@/lib/types";
import { computeCalorieTarget } from "@/lib/scoring";
import { splitTags } from "@/lib/storage";
import { hasGeolocation, gpsErrorHint, requestPosition } from "@/lib/gps";
import { faNum } from "./FoodCard";
import { Chip, EmptyState } from "./ui";
import { PwaInstall } from "./PwaInstall";
import { LocationPicker } from "./LocationPicker";

const ALLERGY_OPTIONS = ["گلوتن", "لبنیات", "تخم‌مرغ", "آجیل و مغزها", "ماهی", "سویا"];
const DIET_OPTIONS = ["گیاه‌خواری", "وگان", "کم‌کربوهیدرات", "کتو", "بدون گلوتن", "بدون لبنیات"];

interface Props {
  profile: Profile;
  onChange: (patch: Partial<Profile>) => void;
  onFeedbackClear: () => void;
  feedbackCount: { liked: number; disliked: number };
  toast: (m: string) => void;
}

export function ProfileScreen({ profile, onChange, onFeedbackClear, feedbackCount, toast }: Props) {
  const ct = computeCalorieTarget(profile);
  const [gpsHint, setGpsHint] = useState("");
  const [manualOpen, setManualOpen] = useState(false);

  function toggle(list: string[], value: string): string[] {
    return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
  }

  async function startGps() {
    if (!hasGeolocation()) {
      setGpsHint("مرورگر شما پشتیبانی از GPS ندارد؛ از لیست زیر شهر خود را انتخاب کنید.");
      setManualOpen(true);
      return;
    }
    setGpsHint("");
    toast("در حال دریافت موقعیت…");
    const out = await requestPosition();
    if (!out.position) {
      const msg = gpsErrorHint(out.error);
      setGpsHint(msg);
      setManualOpen(true);
      toast("دریافت موقعیت ناموفق بود — شهر را از لیست زیر انتخاب کنید");
      return;
    }
    const { latitude, longitude } = out.position.coords;
    let label = "موقعیت فعلی من";
    let provinceName = "";
    let cityName = "";
    try {
      const res = await fetch(`/api/geo/reverse?lat=${latitude}&lng=${longitude}`);
      const j = await res.json();
      if (j.ok) {
        label = j.label || label;
        provinceName = j.province || "";
        cityName = j.city || "";
      }
    } catch {
      label = `موقعیت فعلی (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`;
    }
    const loc: AppLocation = {
      mode: "gps",
      coords: { lat: latitude, lng: longitude },
      province: provinceName,
      city: cityName,
      label,
      resolvedAt: new Date().toISOString(),
    };
    onChange({ location: loc });
    setGpsHint("");
    toast("موقعیت ذخیره شد ✓");
  }

  return (
    <section id="screen-profile" className="screen active" aria-label="پروفایل غذایی">
      <div className="screen-header">
        <h2>👤 پروفایل غذایی</h2>
      </div>
      <p className="screen-subtitle">
        همه‌ی اطلاعات این صفحه به‌صورت خودکار روی همین دستگاه ذخیره می‌شود و پس از بستن برنامه و
        بازگشایی مجدد سر جایش است.
      </p>

      <form
        className="stack-form"
        onSubmit={(e) => {
          e.preventDefault();
          toast("پروفایل ذخیره شد ✓");
        }}
      >
        <div className="field-row">
          <div className="field">
            <label htmlFor="p-age">سن</label>
            <input
              id="p-age"
              type="number"
              min={1}
              max={120}
              value={profile.age ?? ""}
              onChange={(e) => onChange({ age: e.target.value ? Number(e.target.value) : null })}
            />
          </div>
          <div className="field">
            <label htmlFor="p-height">قد (سانتی‌متر)</label>
            <input
              id="p-height"
              type="number"
              min={50}
              max={250}
              value={profile.height ?? ""}
              onChange={(e) => onChange({ height: e.target.value ? Number(e.target.value) : null })}
            />
          </div>
          <div className="field">
            <label htmlFor="p-weight">وزن (کیلوگرم)</label>
            <input
              id="p-weight"
              type="number"
              min={20}
              max={300}
              value={profile.weight ?? ""}
              onChange={(e) => onChange({ weight: e.target.value ? Number(e.target.value) : null })}
            />
          </div>
        </div>

        <div className="field">
          <label>جنسیت <span className="optional-tag">اختیاری، فقط برای تخمین کالری</span></label>
          <div className="chip-row">
            <Chip selected={profile.gender === "female"} onClick={() => onChange({ gender: profile.gender === "female" ? "" : "female" })}>زن</Chip>
            <Chip selected={profile.gender === "male"} onClick={() => onChange({ gender: profile.gender === "male" ? "" : "male" })}>مرد</Chip>
          </div>
        </div>

        <div className="field">
          <label>میزان فعالیت روزانه</label>
          <div className="chip-row">
            <Chip selected={profile.activity === "low"} onClick={() => onChange({ activity: profile.activity === "low" ? "" : "low" })}>کم</Chip>
            <Chip selected={profile.activity === "medium"} onClick={() => onChange({ activity: profile.activity === "medium" ? "" : "medium" })}>متوسط</Chip>
            <Chip selected={profile.activity === "high"} onClick={() => onChange({ activity: profile.activity === "high" ? "" : "high" })}>زیاد</Chip>
          </div>
        </div>

        <div className="field">
          <label>هدف غذایی</label>
          <div className="chip-row">
            <Chip selected={profile.goal === "lose"} onClick={() => onChange({ goal: profile.goal === "lose" ? "" : "lose" })}>کاهش وزن</Chip>
            <Chip selected={profile.goal === "gain"} onClick={() => onChange({ goal: profile.goal === "gain" ? "" : "gain" })}>افزایش وزن</Chip>
            <Chip selected={profile.goal === "maintain"} onClick={() => onChange({ goal: profile.goal === "maintain" ? "" : "maintain" })}>حفظ وزن</Chip>
          </div>
        </div>

        <div className="field">
          <label htmlFor="p-fav">غذاهای مورد علاقه</label>
          <input
            id="p-fav"
            type="text"
            placeholder="با ویرگول جدا کنید، مثلاً: کباب، سالاد"
            defaultValue={profile.favoriteFoods.join("، ")}
            onBlur={(e) => onChange({ favoriteFoods: splitTags(e.target.value) })}
          />
        </div>

        <div className="field">
          <label htmlFor="p-dis">غذاهایی که دوست ندارید</label>
          <input
            id="p-dis"
            type="text"
            placeholder="مثلاً: بادمجان، جگر"
            defaultValue={profile.dislikedFoods.join("، ")}
            onBlur={(e) => onChange({ dislikedFoods: splitTags(e.target.value) })}
          />
        </div>

        <div className="field">
          <label>آلرژی‌ها</label>
          <div className="chip-row">
            {ALLERGY_OPTIONS.map((a) => (
              <Chip key={a} selected={profile.allergies.includes(a)} onClick={() => onChange({ allergies: toggle(profile.allergies, a) })}>
                {a}
              </Chip>
            ))}
          </div>
        </div>

        <div className="field">
          <label>محدودیت‌های غذایی</label>
          <div className="chip-row">
            {DIET_OPTIONS.map((d) => (
              <Chip key={d} selected={profile.dietRestrictions.includes(d)} onClick={() => onChange({ dietRestrictions: toggle(profile.dietRestrictions, d) })}>
                {d}
              </Chip>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="p-special">رژیم خاص <span className="optional-tag">اختیاری</span></label>
          <input
            id="p-special"
            type="text"
            placeholder="مثلاً: رژیم دیابتی"
            defaultValue={profile.specialDiet}
            onBlur={(e) => onChange({ specialDiet: e.target.value.trim() })}
          />
        </div>

        <div className="field">
          <label htmlFor="p-budget">
            بودجه‌ی معمول (تومان)
            <span className="optional-tag">اختیاری</span>
          </label>
          <input
            id="p-budget"
            type="number"
            min={0}
            step={1000}
            value={profile.budget ?? ""}
            onChange={(e) => onChange({ budget: e.target.value ? Number(e.target.value) : null })}
          />
        </div>

        <div className="field">
          <label>موقعیت مکانی</label>
          <div className="chip-row">
            <button type="button" className="btn-ghost" onClick={startGps}>
              📍 دریافت با GPS
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setManualOpen((v) => !v)}
            >
              🗺️ انتخاب از لیست شهرها
            </button>
          </div>
          <p className="location-status">
            {profile.location
              ? `موقعیت فعلی: ${profile.location.label}`
              : "موقعیتی ثبت نشده — می‌توانید با GPS یا انتخاب دستی شهر تنظیم کنید."}
          </p>
          {gpsHint && <p className="gps-hint">{gpsHint}</p>}
          {manualOpen && (
            <LocationPicker
              onSelect={(loc) => {
                onChange({ location: loc });
                setManualOpen(false);
                setGpsHint("");
                toast(`موقعیت روی «${loc.city || loc.label}» تنظیم شد ✓`);
              }}
            />
          )}
        </div>

        {ct.status === "ok" && ct.daily ? (
          <div className="calorie-info">
            <strong>🔥 نیاز تقریبی کالری روزانه: ~{faNum(ct.daily.toLocaleString("en-US"))} کالری</strong>
            <span>
              صبحانه ~{faNum(Math.round((ct.daily * 0.25) / 10) * 10)} · ناهار ~
              {faNum(Math.round((ct.daily * 0.35) / 10) * 10)} · شام ~
              {faNum(Math.round((ct.daily * 0.3) / 10) * 10)} · میان‌وعده ~
              {faNum(Math.round((ct.daily * 0.1) / 10) * 10)}
            </span>
            {ct.note && <span>{ct.note}</span>}
            <small>این عدد یک تخمین کلی برای بزرگسالان است و جایگزین توصیه‌ی پزشک یا متخصص تغذیه نیست.</small>
          </div>
        ) : ct.status === "minor" ? (
          <div className="calorie-info">
            <span>محاسبه‌ی کالری برای زیر ۱۸ سال انجام نمی‌شود؛ برای تغذیه‌ی مناسب با پزشک یا متخصص تغذیه مشورت کنید.</span>
          </div>
        ) : ct.status === "invalid" ? (
          <div className="calorie-info">
            <span>اعداد وارد‌شده معتبر به نظر نمی‌رسد؛ سن، قد و وزن را دوباره بررسی کنید.</span>
          </div>
        ) : (
          <div className="calorie-info">
            <span>اگر سن، قد و وزن را وارد کنید (اختیاری)، پیشنهادها با نیاز تقریبی کالری شما هماهنگ می‌شوند.</span>
          </div>
        )}

        <div className="field">
          <label>پسندها و نپسنده‌ها</label>
          <p style={{ fontSize: 12, color: "var(--muted)", margin: 0 }}>
            👍 پسندیده: {faNum(feedbackCount.liked)} غذا · 👎 رد شده: {faNum(feedbackCount.disliked)} غذا
            (در پیشنهادهای بعدی لحاظ می‌شوند)
          </p>
          <button type="button" className="btn-danger" onClick={onFeedbackClear} disabled={feedbackCount.liked + feedbackCount.disliked === 0}>
            🗑️ پاک کردن پسندها و نپسنده‌ها
          </button>
        </div>

        <button type="submit" className="btn-primary">ذخیره‌ی پروفایل</button>
      </form>

      <h3 className="section-title">📲 نصب روی گوشی</h3>
      <PwaInstall />
    </section>
  );
}
