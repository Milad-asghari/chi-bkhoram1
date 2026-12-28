"use client";

import type { ScoredFood } from "@/lib/types";
import type { Condition, FeedbackState } from "@/lib/types";
import { FoodCard, faNum } from "./FoodCard";
import { EmptyState } from "./ui";

interface Props {
  subtitle: string;
  entries: ScoredFood[];
  totalLeft: number;
  feedback: FeedbackState;
  budgetIgnored: boolean;
  sourceLabel: string;
  condition: Condition;
  onFeedback: (foodId: string, type: "like" | "dislike") => void;
  onMore: () => void;
  onFindRestaurants: (foodId: string) => void;
  onBack: () => void;
}

export function ResultsScreen({
  subtitle,
  entries,
  totalLeft,
  feedback,
  budgetIgnored,
  sourceLabel,
  condition,
  onFeedback,
  onMore,
  onFindRestaurants,
  onBack,
}: Props) {
  const hasSafety = feedback && true;
  return (
    <section id="screen-results" className="screen active" aria-label="پیشنهادها">
      <div className="screen-header">
        <button className="icon-btn" onClick={onBack} aria-label="بازگشت">→</button>
        <div>
          <h2>پیشنهادهای شما</h2>
          <p className="screen-subtitle" style={{ margin: 0 }}>{subtitle}</p>
        </div>
      </div>

      {sourceLabel && (
        <span className="ai-source-tag">
          {sourceLabel === "ai" ? "✨ تحلیل با هوش مصنوعی انجام شد" : sourceLabel === "rule" ? "⚙️ تحلیل با موتور محلی برنامه" : "⚙️ AI در دسترس نبود؛ تحلیل با موتور محلی"}
        </span>
      )}

      {budgetIgnored && (
        <p className="budget-note">
          بودجه‌ی شما ثبت شد، اما تا زمان اتصال منبع قیمت رسمی، قیمت واقعی غذاها در دسترس نیست و
          فیلتر بودجه روی پیشنهادها اعمال نمی‌شود. هیچ عدد تخمینی جای قیمت نمایش داده نمی‌شود.
        </p>
      )}

      {condition.wantTerms?.length && !entries.some((e) => e.wantHit) && entries.length > 0 && (
        <p className="want-note">
          غذایی با «{condition.wantTerms.join("، ")}» که با شرایط شما جور باشد پیدا نکردم؛ نزدیک‌ترین
          گزینه‌ها را نشان می‌دهم.
        </p>
      )}

      {entries.length === 0 ? (
        <EmptyState text="با این شرایط غذایی پیدا نشد. فیلترها را بازتر کنید یا «نمی‌خوام»‌های امروز را بررسی کنید." />
      ) : (
        <>
          <div className="card-list">
            {entries.map((e) => (
              <FoodCard key={e.food.id} entry={e} feedback={feedback} onFeedback={onFeedback} onFindRestaurants={onFindRestaurants} />
            ))}
          </div>
          {totalLeft > 0 && (
            <button type="button" className="btn-secondary btn-more" onClick={onMore}>
              🔄 پیشنهادهای دیگه ({faNum(totalLeft)} غذا باقی مانده)
            </button>
          )}
        </>
      )}
    </section>
  );
}
