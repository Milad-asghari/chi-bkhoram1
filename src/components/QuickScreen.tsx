"use client";

import { useState } from "react";
import type { ScoredFood } from "@/lib/types";
import type { FeedbackState } from "@/lib/types";
import { FoodCard, faNum } from "./FoodCard";
import { EmptyState, Spinner } from "./ui";

interface Props {
  entries: ScoredFood[];
  loading: boolean;
  sourceLabel: string;
  budgetIgnored: boolean;
  hasQuery: boolean;
  feedback: FeedbackState;
  totalLeft: number;
  onSubmit: (text: string) => void;
  onFeedback: (foodId: string, type: "like" | "dislike") => void;
  onMore: () => void;
  onFindRestaurants: (foodId: string) => void;
}

export function QuickScreen({
  entries,
  loading,
  sourceLabel,
  budgetIgnored,
  hasQuery,
  feedback,
  totalLeft,
  onSubmit,
  onFeedback,
  onMore,
  onFindRestaurants,
}: Props) {
  const [text, setText] = useState("");

  return (
    <section id="screen-quick" className="screen active" aria-label="انتخاب سریع">
      <div className="screen-header">
        <h2>⚡ انتخاب سریع</h2>
      </div>
      <p className="screen-subtitle">
        فقط یک جمله بنویسید؛ هر غذایی یا ماده‌ای که نام ببرید (مرغ، قارچ، ماکارونی، سوپ، کباب …)،
        بودجه، وقت و چیزهایی که نمی‌خواهید هم شنیده می‌شود.
      </p>

      <form
        className="stack-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim() && !loading) onSubmit(text);
        }}
      >
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="مثلاً: امشب یه غذای سبک با مرغ می‌خوام، زیر ۳۰۰ هزار تومان، کمتر از ۳۰ دقیقه و بدون ماهی."
        />
        <button type="submit" className="btn-primary" disabled={!text.trim() || loading}>
          پیشنهاد بده ⚡
        </button>
      </form>

      {loading && <Spinner text="در حال تحلیل درخواست شما…" />}
      {!loading && sourceLabel && (
        <span className="ai-source-tag">
          {sourceLabel === "ai" ? "✨ تحلیل با هوش مصنوعی انجام شد" : "⚙️ تحلیل با موتور محلی برنامه"}
        </span>
      )}
      {!loading && budgetIgnored && (
        <p className="budget-note">
          بودجه ثبت شد؛ اما چون قیمت واقعی غذاها از منبع رسمی در دسترس نیست، روی پیشنهادها اعمال
          نشده است.
        </p>
      )}

      <div id="quick-results" className="card-list" style={{ marginTop: 14 }}>
        {loading ? null : entries.length === 0 ? (
          <EmptyState
            text={
              hasQuery
                ? "با این شرایط غذایی پیدا نشد؛ جمله را کمی بازتر بنویسید."
                : "یک جمله بنویس؛ مثلاً «امشب یه غذای سبک با مرغ می‌خوام، ماهی هم دوست ندارم»."
            }
          />
        ) : (
          <>
            {entries.map((e) => (
              <FoodCard key={e.food.id} entry={e} feedback={feedback} onFeedback={onFeedback} onFindRestaurants={onFindRestaurants} />
            ))}
            {totalLeft > 0 && (
              <button type="button" className="btn-secondary btn-more" onClick={onMore}>
                🔄 پیشنهادهای دیگه ({faNum(totalLeft)} غذا باقی مانده)
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
