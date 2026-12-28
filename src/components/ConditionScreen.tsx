"use client";

import { useState } from "react";
import type { Condition, Profile } from "@/lib/types";
import { MEAL_LABELS } from "@/lib/foods";
import { Chip } from "./ui";

interface Props {
  onSubmit: (condition: Condition) => void;
  profile: Profile;
}

export function ConditionScreen({ onSubmit, profile }: Props) {
  const [meal, setMeal] = useState("");
  const [time, setTime] = useState<number | null>(null);
  const [budget, setBudget] = useState<string>("");
  const [weight, setWeight] = useState<"light" | "normal" | "heavy" | "">("");
  const [cuisine, setCuisine] = useState("");
  const [excludeToday, setExcludeToday] = useState("");
  const [freeText, setFreeText] = useState("");

  return (
    <section id="screen-condition" className="screen active" aria-label="شرایط فعلی">
      <div className="screen-header">
        <h2>شرایط فعلی‌تون چیه؟</h2>
      </div>

      <form
        className="stack-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit({
            meal,
            time,
            budget: budget ? Number(budget) : null,
            cuisine,
            weightPref: weight,
            excludeToday: excludeToday.split(/[،,]/).map((s) => s.trim()).filter(Boolean),
            wantTerms: [],
            preferHealthy: false,
            freeText,
          });
        }}
      >
        <div className="field">
          <label>وعده‌ی غذایی</label>
          <div className="chip-row">
            {(["breakfast", "lunch", "dinner", "snack"] as const).map((m) => (
              <Chip key={m} selected={meal === m} onClick={() => setMeal(meal === m ? "" : m)}>
                {MEAL_LABELS[m]}
              </Chip>
            ))}
          </div>
        </div>

        <div className="field">
          <label>چقدر وقت دارید؟ <span className="optional-tag">اختیاری</span></label>
          <div className="chip-row">
            {[
              { v: 15, label: "۱۵ دقیقه" },
              { v: 30, label: "۳۰ دقیقه" },
              { v: 45, label: "۴۵ دقیقه" },
              { v: 120, label: "وقت زیاد دارم" },
            ].map((t) => (
              <Chip key={t.v} selected={time === t.v} onClick={() => setTime(time === t.v ? null : t.v)}>
                {t.label}
              </Chip>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="c-budget">
            بودجه (تومان) <span className="optional-tag">تا اتصال منبع قیمت رسمی اعمال نمی‌شود</span>
          </label>
          <input
            id="c-budget"
            type="number"
            min={0}
            step={1000}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="مثلاً 300000"
          />
        </div>

        <div className="field">
          <label>چقدر سیرکننده باشه؟ <span className="optional-tag">اختیاری</span></label>
          <div className="chip-row">
            <Chip selected={weight === "light"} onClick={() => setWeight(weight === "light" ? "" : "light")}>سبک</Chip>
            <Chip selected={weight === "normal"} onClick={() => setWeight(weight === "normal" ? "" : "normal")}>معمولی</Chip>
            <Chip selected={weight === "heavy"} onClick={() => setWeight(weight === "heavy" ? "" : "heavy")}>سنگین</Chip>
          </div>
        </div>

        <div className="field">
          <label>نوع غذا <span className="optional-tag">اختیاری</span></label>
          <div className="chip-row">
            {["ایرانی", "فست‌فود", "سالاد", "دریایی", "صبحانه‌ای"].map((c) => (
              <Chip key={c} selected={cuisine === c} onClick={() => setCuisine(cuisine === c ? "" : c)}>
                {c}
              </Chip>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="c-exclude">غذایی که امروز نمی‌خواهید <span className="optional-tag">اختیاری</span></label>
          <input
            id="c-exclude"
            type="text"
            value={excludeToday}
            onChange={(e) => setExcludeToday(e.target.value)}
            placeholder="مثلاً ماهی، لبنیات"
          />
        </div>

        <div className="field">
          <label htmlFor="c-free">یا فقط با متن خودتون بگید <span className="optional-tag">اختیاری</span></label>
          <textarea
            id="c-free"
            rows={2}
            value={freeText}
            onChange={(e) => setFreeText(e.target.value)}
            placeholder="مثلاً: امشب یه غذای سبک و ارزون می‌خوام، ماهی هم دوست ندارم."
          />
        </div>

        <button type="submit" className="btn-primary">پیشنهاد بده 🍽️</button>
        <p style={{ fontSize: 12, color: "var(--muted)", margin: 0, lineHeight: 1.9 }}>
          پیشنهادها بر اساس وعده، وقت، سلیقه، پروفایل غذایی و محدودیت‌های ثبت‌شده‌ی شما داده می‌شوند.
          {profile.budget ? " بودجه‌ی معمول شما هم در پروفایل ثبت شده است." : ""}
        </p>
      </form>
    </section>
  );
}
