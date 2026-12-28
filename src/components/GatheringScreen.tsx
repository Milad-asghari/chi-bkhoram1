"use client";

import { useMemo, useState } from "react";
import type { Profile, FeedbackState } from "@/lib/types";
import { GATHERING_OCCASIONS, buildGatheringBoard, ROLE_LABELS, ROLE_SECTIONS } from "@/lib/gathering";
import { faNum } from "./FoodCard";

interface Props {
  profile: Profile;
  feedback: FeedbackState;
  onBack: () => void;
}

const randSeed = () => Math.floor(Math.random() * 1_000_000_000);

export function GatheringScreen({ profile, feedback, onBack }: Props) {
  const [occId, setOccId] = useState(GATHERING_OCCASIONS[0].id);
  const [people, setPeople] = useState(4);
  const [seed, setSeed] = useState(randSeed);

  const board = useMemo(
    () => buildGatheringBoard(occId, people, profile, feedback, seed),
    [occId, people, profile, feedback, seed]
  );

  const occ = GATHERING_OCCASIONS.find((o) => o.id === occId) || GATHERING_OCCASIONS[0];

  // گروه‌بندی پیشنهادها بر اساس نقش: غذاها / خوراکی‌ها / دسرها / ...
  const groups = useMemo(() => {
    if (!board) return [];
    return ROLE_SECTIONS.map((sec) => ({
      ...sec,
      items: board.entries.filter((e) => e.role === sec.role),
    })).filter((g) => g.items.length > 0);
  }, [board]);

  const firstEntryId = board?.entries[0]?.food.id ?? null;

  async function copyShopping() {
    if (!board) return;
    const text =
      `لیست خرید دورهمی «${occ.title}» برای ${faNum(people)} نفر:\n` +
      board.shopping.map((s) => `- ${s.name}${s.count > 1 ? ` ×${s.count}` : ""}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* بی‌اهمیت */
    }
  }

  return (
    <section id="screen-gathering" className="screen active" aria-label="حالت دورهمی">
      <div className="screen-header">
        <h2>🎉 حالت دورهمی</h2>
      </div>
      <p className="screen-subtitle">
        موقعیت دورهمی و تعداد نفرات را بگویید تا منوی دورهمی از غذاهای واقعی برنامه پیشنهاد شود؛
        غذاها، خوراکی‌ها و دسرها هر بار ترکیبی متفاوت دارند و آلرژی‌ها و محدودیت‌های پروفایل شما
        این‌جا هم حذف قطعی‌اند.
      </p>

      <h3 className="section-title">موقعیت دورهمی</h3>
      <div className="chip-row">
        {GATHERING_OCCASIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            className={`cat-tab ${occId === o.id ? "active" : ""}`}
            onClick={() => {
              setOccId(o.id);
              setSeed(randSeed());
            }}
          >
            {o.emoji} {o.title}
          </button>
        ))}
      </div>
      <p className="disclaimer" style={{ marginTop: 8 }}>{occ.blurb}</p>

      <h3 className="section-title">چند نفرید؟</h3>
      <div className="people-stepper">
        <button type="button" aria-label="کمتر" onClick={() => setPeople((p) => Math.max(2, p - 1))}>−</button>
        <span>{faNum(people)} نفر</span>
        <button type="button" aria-label="بیشتر" onClick={() => setPeople((p) => Math.min(12, p + 1))}>+</button>
      </div>

      {board ? (
        <>
          <button
            type="button"
            className="btn-secondary"
            style={{ marginTop: 14, width: "100%" }}
            onClick={() => setSeed(randSeed())}
          >
            🎲 پیشنهاد تازه — یک ترکیب دیگر
          </button>

          <div className="gather-board" style={{ marginTop: 6 }}>
            {groups.map((g) => (
              <div key={g.role}>
                <h3 className="section-title">
                  {g.emoji} {g.title}
                  <small style={{ fontWeight: 600, color: "var(--muted)" }}>
                    {" "}
                    ({faNum(g.items.length)})
                  </small>
                </h3>
                <div className="card-list">
                  {g.items.map((e) => (
                    <article className="food-card gather-card" key={e.food.id}>
                      <div className="food-card-top">
                        <span className="food-emoji" aria-hidden="true">{e.food.emoji}</span>
                        <div style={{ flex: 1 }}>
                          <div className="food-card-heading">{e.food.name}</div>
                          <span className="food-cuisine">{ROLE_LABELS[e.role]}</span>
                        </div>
                      </div>
                      {e.reason && <div className="food-reason">{e.reason}</div>}
                      <div className="food-meta">
                        ⏱ {faNum(e.food.prepTime)} دقیقه · 🔥 {faNum(e.food.calories)} کالری
                      </div>
                      {e.food.id === firstEntryId && board.entries.length > 1 && (
                        <div className="gather-plus">با این شروع می‌کنیم؛ بقیه‌ی میز را کامل می‌کنند.</div>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="disclaimer">{board.note}</p>

          <h3 className="section-title">🛒 لیست خرید این دورهمی</h3>
          <div className="shop-list">
            {board.shopping.map((s) => (
              <div className="shop-item" key={s.name}>
                <span>{s.name}</span>
                {s.count > 1 && <small>×{faNum(s.count)}</small>}
              </div>
            ))}
          </div>
          <button type="button" className="btn-secondary" style={{ marginTop: 12 }} onClick={copyShopping}>
            📋 کپی لیست خرید دورهمی
          </button>
        </>
      ) : (
        <p className="empty-state">
          با محدودیت‌های پروفایل شما برای این موقعیت گزینه‌ای پیدا نشد؛ محدودیت‌ها را در پروفایل مرور کنید.
        </p>
      )}
    </section>
  );
}
