"use client";

import { useMemo, useRef, useState } from "react";
import { ingredientsByCategory, CATEGORY_LABELS, INGREDIENTS, type IngredientCategory } from "@/lib/ingredients";
import { splitFridgeInput, canonIngredient, isKnownIngredient } from "@/lib/matching";
import { computeFridgeMatches, type FridgeMatch } from "@/lib/scoring";
import type { FridgeItem, Profile, FeedbackState } from "@/lib/types";
import { Spinner, EmptyState, Chip } from "./ui";
import { faNum } from "./FoodCard";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function expiryBadge(expiry: string | null): { text: string; cls: string } | null {
  if (!expiry) return null;
  const today = todayIso();
  if (expiry < today) return { text: "منقضی", cls: "" };
  const diff = Math.ceil((new Date(expiry).getTime() - new Date(today).getTime()) / 86400000);
  if (diff <= 2) return { text: `${faNum(diff)} روز تا انقضا`, cls: "soon" };
  return null;
}

interface Props {
  profile: Profile;
  fridgeItems: FridgeItem[];
  feedback: FeedbackState;
  addItem: (name: string) => boolean;
  removeItem: (id: string) => void;
  updateItem: (id: string, patch: Partial<FridgeItem>) => void;
  aiEnabled: boolean;
  toast: (m: string) => void;
}

export function FridgeScreen({
  profile,
  fridgeItems,
  feedback,
  addItem,
  removeItem,
  updateItem,
  aiEnabled,
  toast,
}: Props) {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<IngredientCategory | "all">("all");
  const [unknownNote, setUnknownNote] = useState<string[]>([]);
  const [aiIdeas, setAiIdeas] = useState<{ name: string; why: string; haveIngredients: string[]; missingIngredients: string[]; prepTimeMin?: number }[] | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMsg, setAiMsg] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoFound, setPhotoFound] = useState<{ canonical: string; known: boolean }[] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const byCat = useMemo(() => ingredientsByCategory(), []);
  const catKeys = Object.keys(byCat) as IngredientCategory[];

  const catalog = useMemo(() => {
    const q = query.trim();
    let list: typeof INGREDIENTS = [];
    if (cat === "all") list = INGREDIENTS;
    else list = byCat[cat] || [];
    if (q) {
      list = INGREDIENTS.filter(
        (i) => i.name.includes(q) || i.synonyms.some((s) => s.includes(q))
      );
    }
    return list.slice(0, 200);
  }, [query, cat, byCat]);

  const inFridge = useMemo(() => {
    const set = new Set(fridgeItems.map((i) => canonIngredient(i.name)));
    return set;
  }, [fridgeItems]);

  const result = useMemo(
    () => computeFridgeMatches(profile, fridgeItems, feedback),
    [profile, fridgeItems, feedback]
  );

  function handleAdd() {
    const parts = splitFridgeInput(input);
    if (!parts.length) return;
    const unknown: string[] = [];
    for (const p of parts) {
      const canon = canonIngredient(p);
      if (!isKnownIngredient(p)) unknown.push(p);
      addItem(canon || p);
    }
    setUnknownNote(unknown);
    setInput("");
    if (unknown.length) toast("برخی موارد در کاتالوگ نبود؛ دقیق‌تر بنویسید");
  }

  async function fetchAiIdeas() {
    setAiLoading(true);
    setAiMsg("");
    setAiIdeas(null);
    try {
      const res = await fetch("/api/ai/fridge-ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fridgeItems: fridgeItems.map((i) => i.name),
          profile: {
            allergies: profile.allergies,
            dietRestrictions: profile.dietRestrictions,
            favoriteFoods: profile.favoriteFoods,
            dislikedFoods: profile.dislikedFoods,
            goal: profile.goal,
            budget: profile.budget,
          },
        }),
      });
      const j = await res.json();
      if (j.ok && j.ideas?.length) setAiIdeas(j.ideas);
      else setAiMsg(j.message || "ایده‌ای پیدا نشد");
    } catch {
      setAiMsg("ارتباط با سرور برقرار نشد");
    } finally {
      setAiLoading(false);
    }
  }

  async function handlePhoto(file: File) {
    if (!file) return;
    setPhotoBusy(true);
    setPhotoFound(null);
    setAiMsg("");
    try {
      // کوچک‌سازی عکس در مرورگر تا حجم زیر ۳MB بماند
      const dataUrl = await resizeImage(file, 1280, 0.82);
      const res = await fetch("/api/ai/recognize-fridge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl }),
      });
      const j = await res.json();
      if (j.ok && j.matched?.length) {
        setPhotoFound(j.matched.map((m: any) => ({ canonical: m.canonical, known: m.known })));
      } else {
        setAiMsg(j.message || "ماده‌ای شناسایی نشد");
      }
    } catch {
      setAiMsg("پردازش عکس ناموفق بود");
    } finally {
      setPhotoBusy(false);
    }
  }

  function addAllRecognized() {
    if (!photoFound) return;
    let added = 0;
    for (const it of photoFound) {
      if (it.known && addItem(it.canonical)) added++;
    }
    toast(`${faNum(added)} ماده به یخچال اضافه شد`);
    setPhotoFound(null);
  }

  return (
    <section id="screen-fridge" className="screen active" aria-label="یخچال من">
      <div className="screen-header">
        <h2>🧊 یخچال من</h2>
      </div>
      <p className="screen-subtitle">
        مواد موجود در خانه را انتخاب کنید؛ غذاهایی که با همان مواد کامل درست می‌شوند بالای فهرست
        می‌آیند و اگر چیزی کم باشد، دقیقاً همان کمبود اعلام می‌شود. نمک، فلفل، روغن و سایر مواد پایه
        لازم نیست وارد شوند.
      </p>

      {/* ورودی آزاد */}
      <div className="field">
        <div className="fridge-input-row">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="مثلاً مرغ، تخم‌مرغ، سیب‌زمینی — یا با فاصله پشت‌سرهم"
            aria-label="افزودن ماده غذایی"
          />
          <button type="button" className="btn-secondary" onClick={handleAdd}>
            افزودن
          </button>
        </div>
        {unknownNote.length > 0 && (
          <p className="fridge-note">
            این موارد در کاتالوگ نبودند: {unknownNote.join("، ")}. از کاتالوگ زیر انتخاب کنید یا
            ساده‌تر بنویسید.
          </p>
        )}
      </div>

      {/* جست‌وجو و دسته‌بندی */}
      <div className="field fridge-search-row">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔍 جست‌وجو در کاتالوگ مواد (حدود ۱۶۰ ماده)"
        />
      </div>
      <div className="cat-tabs" role="tablist" aria-label="دسته‌بندی مواد">
        <button
          type="button"
          role="tab"
          className={`cat-tab ${cat === "all" ? "selected" : ""}`}
          onClick={() => setCat("all")}
        >
          همه
        </button>
        {catKeys.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            className={`cat-tab ${cat === c ? "selected" : ""}`}
            onClick={() => setCat(c)}
          >
            {CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      {/* کاتالوگ */}
      <div className="catalog-grid">
        {catalog.map((ing) => {
          const selected = inFridge.has(ing.id);
          return (
            <button
              key={ing.id}
              type="button"
              className={`catalog-item ${selected ? "in-fridge" : ""}`}
              onClick={() => {
                if (selected) {
                  const item = fridgeItems.find((i) => canonIngredient(i.name) === ing.id);
                  if (item) removeItem(item.id);
                } else {
                  addItem(ing.id);
                }
              }}
              title={ing.synonyms.length ? `هم‌ارز: ${ing.synonyms.join("، ")}` : ing.name}
            >
              <span>{ing.name}</span>
              <small>{ing.pantry ? "ماده پایه" : ing.unit}</small>
            </button>
          );
        })}
      </div>
      {catalog.length === 0 && <EmptyState text="چیزی با این جست‌وجو پیدا نشد." />}

      {/* مواد انتخاب‌شده با مقدار و انقضا */}
      <h3 className="section-title">مواد داخل یخچال ({faNum(fridgeItems.length)})</h3>
      {fridgeItems.length === 0 ? (
        <EmptyState text="هنوز چیزی در یخچال نیست؛ از کاتالوگ بالا انتخاب کنید." />
      ) : (
        <div className="fridge-chip-list" style={{ flexDirection: "column" }}>
          {fridgeItems.map((item) => {
            const badge = expiryBadge(item.expiry);
            return (
              <div key={item.id} style={{ background: "var(--surface)", border: "1px solid var(--sand)", borderRadius: 14, padding: "10px 12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span className="fridge-chip">
                    {item.name}
                    {badge && <span className={`exp-badge ${badge.cls}`}>{badge.text}</span>}
                    <button aria-label={`حذف ${item.name}`} onClick={() => removeItem(item.id)}>
                      ×
                    </button>
                  </span>
                  <span className="unit-label" style={{ fontSize: 11, color: "var(--muted)" }}>
                    {faNum(item.qty ?? "—")} {item.unit}
                  </span>
                </div>
                <div className="fridge-item-editor">
                  <label style={{ fontSize: 11, color: "var(--muted)" }}>
                    مقدار:
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={item.qty ?? ""}
                      onChange={(e) =>
                        updateItem(item.id, { qty: e.target.value === "" ? null : Number(e.target.value) })
                      }
                      placeholder="بدون مقدار"
                    />
                  </label>
                  <label style={{ fontSize: 11, color: "var(--muted)", display: "flex", flexDirection: "column" }}>
                    تاریخ انقضا:
                    <input
                      type="date"
                      value={item.expiry ?? ""}
                      onChange={(e) => updateItem(item.id, { expiry: e.target.value || null })}
                    />
                  </label>
                  <span />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {result.ignoredExpired.length > 0 && (
        <p className="fridge-note" style={{ marginTop: 10 }}>
          ⚠️ این مواد تاریخشان گذشته و در پیشنهادها حساب نشدند: {result.ignoredExpired.join("، ")}
        </p>
      )}

      {/* عکس یخچال با AI */}
      <h3 className="section-title">📷 شناخت مواد از عکس</h3>
      <div className="photo-row">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handlePhoto(f);
            e.currentTarget.value = "";
          }}
        />
        <button
          type="button"
          className="btn-secondary"
          disabled={photoBusy || !aiEnabled}
          onClick={() => fileRef.current?.click()}
        >
          {photoBusy ? "در حال بررسی عکس…" : "📷 انتخاب عکس مواد"}
        </button>
        {!aiEnabled && <span style={{ fontSize: 11.5, color: "var(--muted)" }}>نیازمند فعال‌بودن سرویس AI در سرور</span>}
      </div>
      {photoFound && photoFound.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <p className="fridge-note">
            شناسایی‌شده: {photoFound.map((m) => m.canonical).join("، ")} — تایید کنید تا اضافه شوند
            (تشخیص AI ممکن است خطا داشته باشد).
          </p>
          <button type="button" className="btn-primary" onClick={addAllRecognized}>
            افزودن مواد تاییدشده به یخچال
          </button>
        </div>
      )}

      {/* نتایج */}
      <h3 className="fridge-section-title">✅ با همین مواد کامل قابل تهیه است</h3>
      {fridgeItems.length === 0 ? (
        <EmptyState text="برای دیدن غذاهای قابل تهیه، ماده‌ها را وارد کنید." />
      ) : result.matches.length === 0 ? (
        <EmptyState text="با این مواد غذایی کامل پیدا نشد؛ چند ماده دیگر اضافه کنید یا بخش «با یک تا دو ماده‌ی جاافتاده» را ببینید." />
      ) : (
        <div className="card-list">
          {result.matches.slice(0, 12).map((m) => (
            <FridgeMatchCard key={m.food.id} m={m} />
          ))}
        </div>
      )}

      {result.withMissing.length > 0 && (
        <>
          <h3 className="fridge-section-title">🛒 با خرید یکی دو ماده، قابل تهیه است</h3>
          <div className="card-list">
            {result.withMissing.slice(0, 8).map((m) => (
              <FridgeMatchCard key={m.food.id} m={m} />
            ))}
          </div>
        </>
      )}

      {result.hiddenByProfile > 0 && (
        <p className="fridge-note" style={{ marginTop: 10 }}>
          {faNum(result.hiddenByProfile)} غذا به‌خاطر آلرژی یا محدودیت‌های پروفایل شما نمایش داده نشد.
        </p>
      )}

      {/* ایده‌های AI */}
      <h3 className="fridge-section-title">✨ ایده‌ی دستیار هوشمند با همین مواد</h3>
      <button
        type="button"
        className="btn-secondary"
        disabled={!fridgeItems.length || aiLoading || !aiEnabled}
        onClick={fetchAiIdeas}
      >
        {aiLoading ? "در حال فکر کردن…" : "✨ بپرس از دستیار هوشمند"}
      </button>
      {!aiEnabled && (
        <p style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 6 }}>
          این بخش به سرویس هوش مصنوعی نیاز دارد؛ در نبود آن، بخش‌های بالا با موتور محلی کار می‌کنند.
        </p>
      )}
      {aiMsg && <p className="fridge-note" style={{ marginTop: 10 }}>{aiMsg}</p>}
      {aiIdeas && aiIdeas.length > 0 && (
        <div className="card-list" style={{ marginTop: 10 }}>
          {aiIdeas.map((idea, i) => (
            <article key={i} className="food-card">
              <div className="food-card-top">
                <div className="food-emoji">✨</div>
                <div className="food-card-heading">
                  <h3>{idea.name}</h3>
                  <span className="food-cuisine">
                    {idea.prepTimeMin ? `⏱ حدود ${faNum(idea.prepTimeMin)} دقیقه · ` : ""}پیشنهاد هوش مصنوعی
                  </span>
                </div>
              </div>
              <p className="food-reason">💡 {idea.why}</p>
              <p className="food-ingredients">
                <strong>مواد از یخچال:</strong> {idea.haveIngredients?.join("، ") || "—"}
                {idea.missingIngredients?.length > 0 && (
                  <>
                    {" "}
                    · <span className="missing-list">جاافتاده: {idea.missingIngredients.join("، ")}</span>
                  </>
                )}
              </p>
              <p className="source-line">⚠️ دستور هوش مصنوعی است؛ آلرژی‌ها را خودتان هم بررسی کنید.</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function FridgeMatchCard({ m }: { m: FridgeMatch }) {
  return (
    <article className="food-card">
      <div className="food-card-top">
        <div className="food-emoji">{m.food.emoji}</div>
        <div className="food-card-heading">
          <h3>{m.food.name}</h3>
          <span className="food-cuisine">
            ⏱ {faNum(m.food.prepTime)} دقیقه · 🔥 {faNum(m.food.calories)} کالری (تقریبی) · {m.food.cuisine}
          </span>
        </div>
      </div>
      <p className="food-ingredients">
        <strong>مواد استفاده‌شده:</strong> {m.usedIngredients.join("، ")}
        {m.missingIngredients.length > 0 && (
          <>
            {" "}
            · <span className="missing-list">جاافتاده: {m.missingIngredients.join("، ")}</span>
          </>
        )}
      </p>
    </article>
  );
}

/** کوچک‌سازی عکس در مرورگر برای ارسال سبک به سرور */
function resizeImage(file: File, maxSide: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
