"use client";

import { useMemo, useRef, useState } from "react";
import { Camera, RotateCcw, Check } from "lucide-react";
import { ingredientsByCategory, CATEGORY_LABELS, INGREDIENTS, type IngredientCategory } from "@/lib/ingredients";
import { splitFridgeInput, canonIngredient, isKnownIngredient } from "@/lib/matching";
import { computeFridgeMatches, type FridgeMatch } from "@/lib/scoring";
import type { FridgeItem, Profile, FeedbackState } from "@/lib/types";
import { EmptyState, ErrorBanner } from "./ui";
import { faNum } from "./FoodCard";

interface PhotoDetectedItem {
  id: string;
  canonical: string;
  known: boolean;
  selected: boolean;
}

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
  toast: (m: string) => void;
}

export function FridgeScreen({
  profile,
  fridgeItems,
  feedback,
  addItem,
  removeItem,
  updateItem,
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
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [photoFound, setPhotoFound] = useState<PhotoDetectedItem[] | null>(null);
  const [lastDataUrl, setLastDataUrl] = useState<string | null>(null);
  const [showAllCatalog, setShowAllCatalog] = useState(false);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const byCat = useMemo(() => ingredientsByCategory(), []);
  const catKeys = Object.keys(byCat) as IngredientCategory[];

  const catalogFull = useMemo(() => {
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

  const isFiltered = Boolean(query.trim()) || cat !== "all";
  const catalog = showAllCatalog || isFiltered ? catalogFull : catalogFull.slice(0, 12);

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
      else setAiMsg(j.error || j.message || "ایده‌ای پیدا نشد");
    } catch {
      setAiMsg("ارتباط با سرور برقرار نشد");
    } finally {
      setAiLoading(false);
    }
  }

  async function recognizeDataUrl(dataUrl: string) {
    setPhotoBusy(true);
    setPhotoError("");
    setPhotoFound(null);
    try {
      const res = await fetch("/api/ai/recognize-fridge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl }),
      });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j?.ok) {
        setPhotoError(j?.error || "شناسایی مواد از عکس انجام نشد؛ لطفاً دوباره تلاش کنید.");
        return;
      }
      if (Array.isArray(j.matched) && j.matched.length > 0) {
        setPhotoFound(
          j.matched.map((m: { id?: string; canonical?: string; raw?: string; known?: boolean }) => ({
            id: m.id || m.canonical || m.raw || "",
            canonical: m.canonical || m.raw || "",
            known: Boolean(m.known),
            selected: true,
          })).filter((x: PhotoDetectedItem) => Boolean(x.canonical))
        );
      } else {
        setPhotoError("ماده‌ی غذایی مشخصی در این عکس شناسایی نشد. با نور بهتر یا نزدیک‌تر امتحان کنید.");
      }
    } catch {
      setPhotoError("ارتباط با سرور برای بررسی عکس برقرار نشد.");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function handlePhoto(file: File) {
    if (!file) return;
    setPhotoError("");
    setPhotoFound(null);
    setPhotoBusy(true);
    try {
      const dataUrl = await resizeImage(file, 960, 0.78);
      setPhotoPreview(dataUrl);
      setLastDataUrl(dataUrl);
      await recognizeDataUrl(dataUrl);
    } catch {
      setPhotoBusy(false);
      setPhotoError("خواندن این فایل تصویری ممکن نیست؛ لطفاً عکس JPG، PNG یا WebP انتخاب کنید.");
    }
  }

  function toggleDetected(idx: number) {
    setPhotoFound((prev) =>
      prev ? prev.map((it, i) => (i === idx ? { ...it, selected: !it.selected } : it)) : prev
    );
  }

  function addSelectedRecognized() {
    if (!photoFound) return;
    let added = 0;
    for (const it of photoFound) {
      if (!it.selected) continue;
      if (addItem(it.known ? it.id : it.canonical)) added++;
    }
    if (added > 0) {
      toast(`${faNum(added)} ماده به یخچال اضافه شد`);
      setPhotoFound(null);
    } else {
      toast("موارد انتخاب‌شده قبلاً در یخچال هستند");
    }
  }

  return (
    <section id="screen-fridge" className="screen active" aria-label="یخچال من">
      <div className="screen-header">
        <h2>🧊 یخچال من</h2>
      </div>
      <p className="screen-subtitle">
        مواد موجود را اضافه کنید یا از آن‌ها عکس بگیرید تا غذاهای قابل تهیه فوری پیشنهاد شود.
      </p>

      <div className="fridge-top-grid">
        {/* ورودی آزاد */}
        <div className="fridge-panel">
          <h3 className="fridge-panel-title">➕ افزودن سریع ماده</h3>
          <div className="fridge-input-row">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              placeholder="مثلاً مرغ، تخم‌مرغ، سیب‌زمینی"
              aria-label="افزودن ماده غذایی"
            />
            <button type="button" className="btn-secondary" onClick={handleAdd}>
              افزودن
            </button>
          </div>
          {unknownNote.length > 0 && (
            <p className="fridge-note" style={{ marginTop: 8, marginBottom: 0 }}>
              این موارد در کاتالوگ نبودند اما اضافه شدند: {unknownNote.join("، ")}.
            </p>
          )}
        </div>

        {/* عکس یخچال با AI */}
        <div className="fridge-panel fridge-photo-card">
          <h3 className="fridge-panel-title">
            <Camera size={16} aria-hidden="true" />
            <span>شناخت مواد از عکس</span>
          </h3>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handlePhoto(f);
              e.currentTarget.value = "";
            }}
          />
          <div className="photo-row">
            <button
              type="button"
              className="btn-secondary"
              disabled={photoBusy}
              onClick={() => fileRef.current?.click()}
            >
              {photoBusy ? "در حال بررسی عکس…" : photoPreview ? "انتخاب عکس دیگر" : "انتخاب یا گرفتن عکس مواد"}
            </button>
            {photoPreview && !photoBusy && (
              <button
                type="button"
                className="btn-ghost btn-small"
                onClick={() => {
                  setPhotoPreview(null);
                  setLastDataUrl(null);
                  setPhotoFound(null);
                  setPhotoError("");
                }}
              >
                حذف عکس
              </button>
            )}
          </div>

          {photoPreview && (
            <div className="photo-preview-wrap">
              <img src={photoPreview} alt="پیش‌نمایش عکس مواد غذایی" className="photo-preview" />
            </div>
          )}

          {photoError && (
            <div className="photo-error-wrap">
              <ErrorBanner
                message={photoError}
                onRetry={lastDataUrl && !photoBusy ? () => void recognizeDataUrl(lastDataUrl) : undefined}
              />
            </div>
          )}

          {photoFound && photoFound.length > 0 && (
            <div className="photo-found-box">
              <p className="fridge-note" style={{ marginBottom: 8 }}>
                موارد شناسایی‌شده (برای انتخاب یا لغو لمس کنید):
              </p>
              <div className="photo-found-chips">
                {photoFound.map((it, idx) => (
                  <button
                    key={`${it.id}-${idx}`}
                    type="button"
                    className={`chip ${it.selected ? "selected" : ""}`}
                    onClick={() => toggleDetected(idx)}
                  >
                    {it.selected && <Check size={13} aria-hidden="true" />}
                    <span>{it.canonical}</span>
                  </button>
                ))}
              </div>
              <div className="photo-found-actions">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!photoFound.some((x) => x.selected)}
                  onClick={addSelectedRecognized}
                >
                  افزودن {faNum(photoFound.filter((x) => x.selected).length)} ماده به یخچال
                </button>
                {lastDataUrl && (
                  <button
                    type="button"
                    className="btn-ghost btn-small"
                    disabled={photoBusy}
                    onClick={() => void recognizeDataUrl(lastDataUrl)}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>بررسی دوباره</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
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
      <div className="catalog-wrap">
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
                <small>{ing.pantry ? "پایه" : ing.unit}</small>
              </button>
            );
          })}
        </div>
        {catalogFull.length === 0 && <EmptyState text="چیزی با این جست‌وجو پیدا نشد." />}
        {!isFiltered && catalogFull.length > 12 && (
          <button
            type="button"
            className="catalog-toggle-btn"
            onClick={() => setShowAllCatalog((v) => !v)}
          >
            {showAllCatalog
              ? "نمایش کمتر"
              : `نمایش همه‌ی ${faNum(catalogFull.length)} ماده کاتالوگ`}
          </button>
        )}
      </div>

      {/* مواد انتخاب‌شده با مقدار و انقضا */}
      <h3 className="section-title">مواد داخل یخچال ({faNum(fridgeItems.length)})</h3>
      {fridgeItems.length === 0 ? (
        <EmptyState text="هنوز چیزی در یخچال نیست؛ از بالا انتخاب کنید." />
      ) : (
        <div className="fridge-chip-list">
          {fridgeItems.map((item) => {
            const badge = expiryBadge(item.expiry);
            const isEditing = expandedItemId === item.id;
            return (
              <div key={item.id} className="fridge-item-card">
                <div className="fridge-item-head">
                  <span className="fridge-chip">
                    {item.name}
                    {badge && <span className={`exp-badge ${badge.cls}`}>{badge.text}</span>}
                    <button type="button" aria-label={`حذف ${item.name}`} onClick={() => removeItem(item.id)}>
                      ×
                    </button>
                  </span>
                  <div className="fridge-item-actions">
                    {item.qty !== null && (
                      <span className="unit-label">
                        {faNum(item.qty)} {item.unit}
                      </span>
                    )}
                    <button
                      type="button"
                      className={`fridge-edit-btn ${isEditing ? "active" : ""}`}
                      onClick={() => setExpandedItemId(isEditing ? null : item.id)}
                    >
                      {isEditing ? "بستن" : "جزئیات"}
                    </button>
                  </div>
                </div>
                {isEditing && (
                  <div className="fridge-item-editor">
                    <label>
                      <span>مقدار ({item.unit}):</span>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={item.qty ?? ""}
                        onChange={(e) =>
                          updateItem(item.id, { qty: e.target.value === "" ? null : Number(e.target.value) })
                        }
                        placeholder="مثلاً ۲"
                      />
                    </label>
                    <label>
                      <span>تاریخ انقضا:</span>
                      <input
                        type="date"
                        value={item.expiry ?? ""}
                        onChange={(e) => updateItem(item.id, { expiry: e.target.value || null })}
                      />
                    </label>
                  </div>
                )}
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
        disabled={!fridgeItems.length || aiLoading}
        onClick={fetchAiIdeas}
      >
        {aiLoading ? "در حال فکر کردن…" : "✨ بپرس از دستیار هوشمند"}
      </button>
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

/** کوچک‌سازی و تبدیل عکس به JPEG در مرورگر برای ارسال سریع و سبک به سرور */
async function resizeImage(file: File, maxSide: number, quality: number): Promise<string> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      let { width, height } = bitmap;
      if (width > maxSide || height > maxSide) {
        const ratio = Math.min(maxSide / width, maxSide / height);
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(bitmap, 0, 0, width, height);
        bitmap.close?.();
        return canvas.toDataURL("image/jpeg", quality);
      }
      bitmap.close?.();
    } catch {
      // Fall back to FileReader + Image below
    }
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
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
