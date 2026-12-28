"use client";

import type { ScoredFood } from "@/lib/types";
import type { FeedbackState } from "@/lib/types";
import { MEAL_LABELS, WEIGHT_LABELS } from "@/lib/foods";

export function faNum(n: number | string | null | undefined): string {
  if (n === null || n === undefined) return "";
  return String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

function toman(n: number): string {
  return Number(n).toLocaleString("en-US") + " تومان";
}

/** بخش قیمت — صادقانه: تا وقتی منبع قیمت رسمی متصل نباشد «در دسترس نیست» */
function PriceBox({ quotes }: { quotes?: Array<{ amount: number; source: string; fetchedAt: string; currency: string }> }) {
  if (!quotes || quotes.length === 0) {
    return (
      <div className="price-box">
        <span className="price-unavailable">قیمت در دسترس نیست</span>
        <div className="price-source">
          قیمت غذا فقط از منبع رسمی متصل دریافت می‌شود و بدون منبع، هیچ عددی نمایش داده نمی‌شود.
        </div>
      </div>
    );
  }
  return (
    <div className="price-box">
      {quotes.map((q, i) => (
        <div key={i}>
          <span className="price-value">{toman(q.amount)}</span> — منبع: {q.source} · زمان دریافت:{" "}
          {new Date(q.fetchedAt).toLocaleString("fa-IR")}
        </div>
      ))}
    </div>
  );
}

export function FoodCard({
  entry,
  feedback,
  onFeedback,
  onFindRestaurants,
}: {
  entry: ScoredFood;
  feedback: FeedbackState;
  onFeedback: (foodId: string, type: "like" | "dislike") => void;
  onFindRestaurants?: (foodId: string) => void;
}) {
  const { food, score, factors } = entry;
  const liked = feedback.liked.includes(food.id);
  const ring = `conic-gradient(var(--turquoise) ${score * 3.6}deg, var(--sand) 0deg)`;
  const reason =
    factors.length ? factors.slice(0, 4).join("؛ ") + "." : "بر اساس شرایط فعلی شما انتخاب شد.";

  return (
    <article className="food-card">
      <div className="food-card-top">
        <div className="food-emoji">{food.emoji}</div>
        <div className="food-card-heading">
          <h3>{food.name}</h3>
          <span className="food-cuisine">
            {food.cuisine} · {WEIGHT_LABELS[food.weight]}
            {food.meals.length ? ` · برای ${food.meals.map((m) => MEAL_LABELS[m]).join(" و ")}` : ""}
          </span>
        </div>
        <div className="score-ring" style={{ background: ring }} title="امتیاز تطابق با شرایط شما">
          <span>{faNum(score)}</span>
        </div>
      </div>
      <div className="food-meta">
        <span>🔥 {faNum(food.calories)} کالری (تقریبی)</span>
        <span>⏱ {faNum(food.prepTime)} دقیقه</span>
      </div>
      <PriceBox />
      <p className="food-ingredients">
        <strong>مواد اصلی:</strong> {food.ingredients.join("، ")}
      </p>
      <p className="food-reason">💡 {reason}</p>
      <div className="food-feedback">
        <button
          type="button"
          className={`btn-ghost ${liked ? "is-liked" : ""}`}
          onClick={() => onFeedback(food.id, "like")}
        >
          👍 {liked ? "پسندیده شد" : "دوست دارم"}
        </button>
        <button type="button" className="btn-ghost" onClick={() => onFeedback(food.id, "dislike")}>
          👎 نمی‌خوام
        </button>
        {onFindRestaurants && (
          <button
            type="button"
            className="btn-ghost btn-small"
            onClick={() => onFindRestaurants(food.id)}
          >
            🍴 رستوران‌های نزدیک برای این غذا
          </button>
        )}
      </div>
    </article>
  );
}
