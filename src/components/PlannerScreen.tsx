"use client";

import type { PlanDay, Profile, FeedbackState, FridgeItem } from "@/lib/types";
import {
  PLAN_MEALS,
  buildShoppingList,
  computeCalorieTarget,
  foodById,
  plannerProfileSummary,
  slotReasons,
} from "@/lib/scoring";
import { faNum } from "./FoodCard";
import { EmptyState } from "./ui";
import { canonIngredient, ingredientMatches } from "@/lib/matching";
import { INGREDIENT_BY_ID } from "@/lib/ingredients";

const SHOP_CATEGORY_FA: Record<string, string> = {
  protein: "پروتئین‌ها",
  vegetable: "سبزیجات",
  fruit: "میوه‌ها",
  dairy: "لبنیات",
  grain: "نان و غلات",
  legume: "حبوبات",
  herb: "سبزی و گیاهان",
  spice: "ادویه‌ها",
  sauce: "سس و چاشنی",
  canned: "کنسرو و غذای آماده",
  dried: "خشکبار و دانه",
  drink: "نوشیدنی‌ها",
  other: "سایر",
};

interface Props {
  plan: PlanDay[] | null;
  profile: Profile;
  feedback: FeedbackState;
  fridgeItems: FridgeItem[];
  shopChecked: Record<string, boolean>;
  onGenerate: () => void;
  onReroll: (dayIdx: number, mealKey: string) => void;
  onShopCheck: (name: string, checked: boolean) => void;
  onAddFridge: (name: string) => void;
  onCopyShopping: () => void;
  onOpenProfile: () => void;
}

export function PlannerScreen({
  plan,
  profile,
  feedback,
  fridgeItems,
  shopChecked,
  onGenerate,
  onReroll,
  onShopCheck,
  onAddFridge,
  onCopyShopping,
  onOpenProfile,
}: Props) {
  const ct = computeCalorieTarget(profile);
  const summary = plannerProfileSummary(profile, feedback, fridgeItems);

  let weekKcal = 0;
  if (plan) {
    for (const d of plan)
      for (const id of Object.values(d.slots)) {
        const f = id ? foodById(id) : null;
        if (f) weekKcal += f.calories;
      }
  }

  const shopping = plan ? buildShoppingList(plan) : [];

  return (
    <section id="screen-planner" className="screen active" aria-label="برنامه‌ی هفتگی">
      <div className="screen-header">
        <h2>📅 برنامه‌ی هفتگی</h2>
      </div>
      <p className="screen-subtitle">
        برنامه بر اساس پروفایل شما ساخته می‌شود: آلرژی‌ها و محدودیت‌ها حذف قطعی‌اند، علاقه‌مندی‌ها و
        هدف و کالری روی امتیاز هر غذا اثر می‌گذارند، و مواد موجود در یخچال هم شانس غذای خودشان را
        بالا می‌برد. برای متنوع‌بودن، تکرار غذا در هفته و دو غذای سنگین در یک روز کنترل می‌شود.
      </p>

      {/* پنل شفافیت: دقیقاً چه چیزهایی از پروفایل شما اعمال شده */}
      {summary.empty ? (
        <div className="plan-profile-panel empty">
          <strong>پروفایل شما خالی است.</strong>
          <span>
            این برنامه فقط با قواعد عمومی ساخته شده است. برای اینکه برنامه‌ی هفته واقعاً شخصی شود
            (بدون آلرژی‌ها، با هدف و علاقه‌مندی‌ها و مواد یخچال خودتان)، پروفایل را کامل کنید.
          </span>
          <button type="button" className="btn-secondary" onClick={onOpenProfile}>
            👤 تکمیل پروفایل
          </button>
        </div>
      ) : (
        <div className="plan-profile-panel">
          <strong>بر اساس پروفایل شما:</strong>
          <div className="chip-row" style={{ marginTop: 8 }}>
            {summary.chips.map((c) => (
              <span className="plan-chip" key={c}>{c}</span>
            ))}
            {summary.fridgeCount > 0 && (
              <span className="plan-chip fridge">🧊 با توجه به {faNum(summary.fridgeCount)} ماده‌ی یخچال شما</span>
            )}
            {summary.calorieDaily && (
              <span className="plan-chip">🔥 سقف کالری روزانه ~{faNum(summary.calorieDaily.toLocaleString("en-US"))}</span>
            )}
          </div>
          {summary.excludedCount > 0 && (
            <small>
              به‌خاطر آلرژی‌ها، محدودیت‌ها و نپسندیده‌های پروفایل، {faNum(summary.excludedCount)} غذا از
              پایگاه، از ابتدا از برنامه کنار گذاشته شده است.
            </small>
          )}
          {summary.budget && (
            <small>
              بودجه ثبت شده، اما چون قیمت واقعی غذاها از منبع رسمی در دسترس نیست، روی برنامه اعمال
              نمی‌شود؛ هیچ عدد ساختگی جای آن استفاده نمی‌شود.
            </small>
          )}
        </div>
      )}

      {ct.status === "ok" && ct.daily && (
        <div className="calorie-info" style={{ marginBottom: 12 }}>
          <strong>🔥 نیاز تقریبی کالری روزانه: ~{faNum(ct.daily.toLocaleString("en-US"))} کالری</strong>
          <small>برنامه‌ی هفته با سقف کالری هر وعده هماهنگ می‌شود.</small>
        </div>
      )}

      <button type="button" className="btn-primary" onClick={onGenerate}>
        {plan ? "🔄 ساخت یک برنامه‌ی جدید" : "ساخت برنامه‌ی هفته ✨"}
      </button>

      {!plan ? (
        <EmptyState text="برای شروع، دکمه‌ی «ساخت برنامه‌ی هفته» را بزنید." />
      ) : (
        <>
          <div className="card-list planner-days" style={{ marginTop: 14 }}>
            {plan.map((d, di) => {
              let kcal = 0;
              for (const id of Object.values(d.slots)) {
                const f = id ? foodById(id) : null;
                if (f) kcal += f.calories;
              }
              return (
                <article className="plan-day" key={d.day}>
                  <div className="plan-day-head">
                    <h3>{d.day}</h3>
                    <span className="plan-day-kcal">
                      🔥 {faNum(kcal)}
                      {ct.status === "ok" && ct.daily ? ` / ~${faNum(ct.daily)}` : ""} کالری
                    </span>
                  </div>
                  {PLAN_MEALS.map((m) => {
                    const food = d.slots[m.key] ? foodById(d.slots[m.key]!) : null;
                    const reasons = food ? slotReasons(food, profile, feedback, fridgeItems, m.key) : [];
                    return (
                      <div className="plan-slot-wrap" key={m.key}>
                        <div className="plan-slot">
                          <span className="plan-slot-label">{m.icon} {m.label}</span>
                          <span className="plan-slot-food">
                            {food ? `${food.emoji} ${food.name}` : "— غذای سازگار پیدا نشد"}
                          </span>
                          <span className="plan-slot-kcal">{food ? faNum(food.calories) : ""}</span>
                          <button
                            type="button"
                            className="plan-reroll"
                            title="یک گزینه‌ی دیگر"
                            onClick={() => onReroll(di, m.key)}
                          >
                            🔄
                          </button>
                        </div>
                        {reasons.length > 0 && (
                          <div className="plan-reasons">
                            {reasons.map((r) => (
                              <span className="plan-reason" key={r}>{r}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </article>
              );
            })}
          </div>

          <h3 className="section-title">🛒 لیست خرید هوشمند هفته</h3>
          <p className="screen-subtitle">
            مواد لازم برای همین برنامه، دسته‌بندی‌شده و با توجه به یخچال شما (نمک، فلفل و مواد
            پایه حساب نشده). مجموع کالری هفته: {faNum(weekKcal.toLocaleString("en-US"))}
          </p>

          {(() => {
            // دسته‌بندی + برچسب یخچال
            const groups = new Map<string, { name: string; count: number; inFridge: boolean }[]>();
            for (const s of shopping) {
              const canon = canonIngredient(s.name);
              const cat = INGREDIENT_BY_ID[canon]?.category || "other";
              const inFridge = fridgeItems.some((i) => ingredientMatches(i.name, s.name));
              const arr = groups.get(cat) || [];
              arr.push({ ...s, inFridge });
              groups.set(cat, arr);
            }
            const order = ["protein", "vegetable", "fruit", "dairy", "grain", "legume", "herb", "canned", "dried", "sauce", "spice", "drink", "other"];
            const bought = shopping.filter((s) => shopChecked[s.name]).length;
            const pct = shopping.length ? Math.round((bought / shopping.length) * 100) : 0;

            return (
              <>
                <div className="shop-progress-wrap">
                  <div className="shop-progress-bar" aria-hidden="true">
                    <div className="shop-progress-fill" style={{ width: `${pct}%` }}></div>
                  </div>
                  <small>
                    {faNum(bought)} از {faNum(shopping.length)} ماده خریده شد ({faNum(pct)}٪)
                  </small>
                </div>

                {order.filter((c) => groups.has(c)).map((cat) => (
                  <div key={cat} className="shop-cat">
                    <h4 className="shop-cat-title">{SHOP_CATEGORY_FA[cat] || cat}</h4>
                    <div className="shop-list">
                      {groups.get(cat)!.map((s) => (
                        <label className={`shop-item ${shopChecked[s.name] ? "checked" : ""}`} key={s.name}>
                          <input
                            type="checkbox"
                            checked={Boolean(shopChecked[s.name])}
                            onChange={(e) => onShopCheck(s.name, e.target.checked)}
                          />
                          <span>{s.name}</span>
                          {s.count > 1 && <small>×{faNum(s.count)}</small>}
                          {s.inFridge && <span className="shop-fridge-tag">🧊 در یخچال دارید</span>}
                          {!s.inFridge && !shopChecked[s.name] && (
                            <button
                              type="button"
                              className="shop-add-btn"
                              title="افزودن به یخچال"
                              onClick={(e) => {
                                e.preventDefault();
                                onAddFridge(s.name);
                              }}
                            >
                              + یخچال
                            </button>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            );
          })()}

          <button type="button" className="btn-secondary" style={{ marginTop: 12 }} onClick={onCopyShopping}>
            📋 کپی لیست خرید
          </button>
        </>
      )}
    </section>
  );
}
