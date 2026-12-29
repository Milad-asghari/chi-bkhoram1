"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getRecommendations, rerollSlot, generateWeekPlan, buildShoppingList as buildShoppingListLocal } from "@/lib/scoring";
import { parseQuickText } from "@/lib/parser";
import { canonIngredient } from "@/lib/matching";
import { INGREDIENT_BY_ID } from "@/lib/ingredients";
import { loadStore, saveStore, DEFAULT_STORE } from "@/lib/storage";
import type { StoreShape } from "@/lib/storage";
import type { Condition, FridgeItem, FeedbackState, AppLocation } from "@/lib/types";
import type { WeatherNow } from "@/lib/weather";
import { applyWeatherBias } from "@/lib/weather";
import { FOODS, MEAL_LABELS } from "@/lib/foods";
import { HomeScreen } from "@/components/HomeScreen";
import { ConditionScreen } from "@/components/ConditionScreen";
import { ResultsScreen } from "@/components/ResultsScreen";
import { QuickScreen } from "@/components/QuickScreen";
import { FridgeScreen } from "@/components/FridgeScreen";
import { PlannerScreen } from "@/components/PlannerScreen";
import { GatheringScreen } from "@/components/GatheringScreen";
import { ProfileScreen } from "@/components/ProfileScreen";
import { RestaurantsScreen } from "@/components/RestaurantsScreen";
import { AiAssistant } from "@/components/AiAssistant";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { Toast, Skeletons } from "@/components/ui";
import { faNum } from "@/components/FoodCard";
import { Home, Zap, Refrigerator, CalendarDays, User, Sparkles, UtensilsCrossed } from "lucide-react";

type Screen = "home" | "condition" | "results" | "quick" | "fridge" | "planner" | "profile" | "restaurants" | "gathering";

const PAGE_SIZE = 5;

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export default function App() {
  const [store, setStore] = useState<StoreShape>(DEFAULT_STORE);
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<Screen>("home");
  const [resultsState, setResultsState] = useState<{ condition: Condition; offset: number; sourceLabel: string } | null>(null);
  const [quickState, setQuickState] = useState<{
    condition: Condition;
    offset: number;
    sourceLabel: string;
    budgetIgnored: boolean;
  } | null>(null);
  const [quickLoading, setQuickLoading] = useState(false);
  const [aiDrawer, setAiDrawer] = useState(false);
  const [restaurantSubtitle, setRestaurantSubtitle] = useState("");
  const [restaurantTypes, setRestaurantTypes] = useState<string[]>(["restaurant", "fast_food", "cafe"]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherNow | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2400);
  }, []);

  const goto = useCallback((s: string) => setScreen(s as Screen), []);

  /* ---------- بارگذاری و ذخیره‌سازی ---------- */
  useEffect(() => {
    const s = loadStore();
    setStore(s);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveStore(store);
  }, [store, hydrated]);

  /* ---------- آب‌وهوای واقعی (اگر موقعیت ثبت شده باشد) ---------- */
  const coords = store.profile.location?.coords;
  useEffect(() => {
    if (!coords) {
      setWeather(null);
      return;
    }
    let alive = true;
    fetch(`/api/weather?lat=${coords.lat}&lng=${coords.lng}`)
      .then((r) => r.json())
      .then((j) => {
        if (alive && j.ok && j.weather) setWeather(j.weather as WeatherNow);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [coords?.lat, coords?.lng]);

  const patchProfile = useCallback((patch: Partial<StoreShape["profile"]>) => {
    setStore((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  }, []);

  const setFeedbackState = useCallback((fn: (fb: FeedbackState) => FeedbackState) => {
    setStore((s) => ({ ...s, feedback: fn(s.feedback) }));
  }, []);

  /* ---------- پیشنهادها (موتور محلی) ---------- */
  const PAGE_POOL_LIMIT = 60;

  const resultsView = useMemo(() => {
    if (!resultsState) return null;
    const { results, budgetIgnored } = getRecommendations(
      store.profile,
      resultsState.condition,
      store.feedback
    );
    const biased = applyWeatherBias(results, weather);
    const pool = biased.slice(0, PAGE_POOL_LIMIT);
    let offset = resultsState.offset;
    if (offset >= pool.length) offset = Math.max(0, pool.length - PAGE_SIZE);
    const page = pool.slice(offset, offset + PAGE_SIZE);
    return { page, totalLeft: pool.length - (offset + page.length), budgetIgnored, offset };
  }, [resultsState, store.profile, store.feedback, weather]);

  const quickView = useMemo(() => {
    if (!quickState) return null;
    const { results, budgetIgnored } = getRecommendations(
      store.profile,
      quickState.condition,
      store.feedback
    );
    const biased = applyWeatherBias(results, weather);
    const pool = biased.slice(0, PAGE_POOL_LIMIT);
    let offset = quickState.offset;
    if (offset >= pool.length) offset = Math.max(0, pool.length - PAGE_SIZE);
    const page = pool.slice(offset, offset + PAGE_SIZE);
    return { page, totalLeft: pool.length - (offset + page.length), budgetIgnored, offset };
  }, [quickState, store.profile, store.feedback, weather]);

  function submitCondition(condition: Condition) {
    setResultsState({ condition, offset: 0, sourceLabel: "" });
    setScreen("results");
  }

  async function submitQuick(text: string) {
    setQuickLoading(true);
    try {
      let condition: Condition;
      let sourceLabel = "rule";
      let budgetIgnored = false;
      try {
        const res = await fetch("/api/ai/parse-condition", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });
        const j = await res.json();
        if (j.ok && j.condition) {
          condition = j.condition as Condition;
          sourceLabel = j.source; // ai | rule | rule-fallback
        } else {
          condition = parseQuickText(text);
        }
      } catch {
        // سرور در دسترس نیست — موتور محلی
        condition = parseQuickText(text);
      }
      const rec = getRecommendations(store.profile, condition, store.feedback);
      budgetIgnored = rec.budgetIgnored;
      setQuickState({ condition, offset: 0, sourceLabel, budgetIgnored });
    } finally {
      setQuickLoading(false);
    }
  }

  function handleFeedback(foodId: string, type: "like" | "dislike") {
    setFeedbackState((fb) => {
      const liked = fb.liked.filter((id) => id !== foodId);
      const disliked = fb.disliked.filter((id) => id !== foodId);
      if (type === "like") liked.push(foodId);
      else {
        disliked.push(foodId);
        if (!fb.rejectedThisSession.includes(foodId)) fb.rejectedThisSession.push(foodId);
      }
      return {
        liked,
        disliked,
        rejectedThisSession: fb.rejectedThisSession.slice(-60),
      };
    });
    if (type === "dislike") {
      toast("باشه، دیگه این غذا رو پیشنهاد نمی‌دم");
    } else {
      toast("ثبت شد؛ از این جور غذاها بیشتر پیشنهاد می‌دم");
    }
  }

  function findRestaurantsForFood(foodId: string) {
    const food = FOODS.find((f) => f.id === foodId);
    const cuisine = food?.cuisine || "";
    const types = cuisine.includes("فست‌فود") ? ["fast_food", "restaurant"] : cuisine.includes("صبحانه") ? ["cafe", "restaurant"] : ["restaurant"];
    setRestaurantTypes(types);
    setRestaurantSubtitle(
      `برای «${food?.name || "این غذا"}» — مکان‌های نزدیکِ مرتبط روی نقشه نمایش داده می‌شود.`
    );
    setScreen("restaurants");
  }

  /* ---------- یخچال ---------- */
  function addFridgeItem(name: string): boolean {
    const trimmed = name.trim();
    if (!trimmed) return false;
    const canon = canonIngredient(trimmed);
    const exists = store.fridgeItems.some((i) => canonIngredient(i.name) === canon);
    if (exists) return false;
    const def = INGREDIENT_BY_ID[canon];
    const item: FridgeItem = {
      id: newId(),
      name: def ? def.id : trimmed,
      qty: null,
      unit: def?.unit || "عدد",
      expiry: null,
      addedAt: new Date().toISOString(),
      category: def?.category || "other",
    };
    setStore((s) => ({ ...s, fridgeItems: [...s.fridgeItems, item] }));
    return true;
  }

  function removeFridgeItem(id: string) {
    setStore((s) => ({ ...s, fridgeItems: s.fridgeItems.filter((i) => i.id !== id) }));
  }

  function updateFridgeItem(id: string, patch: Partial<FridgeItem>) {
    setStore((s) => ({
      ...s,
      fridgeItems: s.fridgeItems.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    }));
  }

  /* ---------- برنامه‌ی هفته ---------- */
  function handleGeneratePlan() {
    setStore((s) => ({ ...s, plan: generateWeekPlan(s.profile, s.feedback, s.fridgeItems), shopChecked: {} }));
    toast("برنامه‌ی هفته بر اساس پروفایل شما ساخته شد ✓");
  }

  function handleReroll(dayIdx: number, mealKey: string) {
    setStore((s) => {
      const plan = s.plan ? JSON.parse(JSON.stringify(s.plan)) : null;
      if (plan) rerollSlot(plan, s.profile, s.feedback, dayIdx, mealKey, s.fridgeItems);
      return { ...s, plan };
    });
  }

  async function handleCopyShopping() {
    if (!store.plan) return;
    const items = buildShoppingListLocal(store.plan);
    const text = "لیست خرید هفته:\n" + items.map((x) => `- ${x.name}${x.count > 1 ? ` ×${x.count}` : ""}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast("لیست خرید کپی شد ✓");
    } catch {
      toast("کپی نشد؛ مرورگر اجازه نداد");
    }
  }

  /* ---------- موقعیت ---------- */
  function setLocation(loc: AppLocation) {
    patchProfile({ location: loc });
  }

  const hasProfileData = Boolean(
    store.profile.age || store.profile.goal || store.profile.allergies.length ||
    store.profile.dietRestrictions.length || store.profile.favoriteFoods.length
  );

  const contextSummary = resultsView
    ? `آخرین پیشنهادها: ${resultsView.page.map((e) => e.food.name).join("، ")}`
    : store.plan
      ? "کاربر برنامه‌ی هفتگی دارد."
      : "";

  if (!hydrated) {
    return (
      <div className="app-shell">
        <header className="app-header">
          <div className="brand">
            <div className="brand-right">
              <span className="brand-mark" aria-hidden="true">
                <UtensilsCrossed size={20} strokeWidth={2.2} />
              </span>
              <div>
                <h1>چی بخورم؟</h1>
                <p>دستیار هوشمند انتخاب غذا</p>
              </div>
            </div>
          </div>
        </header>
        <main id="app-main">
          <Skeletons count={4} />
        </main>
        <Toast message={toastMsg} />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-right">
            <span className="brand-mark" aria-hidden="true">
              <UtensilsCrossed size={20} strokeWidth={2.2} />
            </span>
            <div>
              <h1>چی بخورم؟</h1>
              <p>دستیار هوشمند انتخاب غذا</p>
            </div>
          </div>
          <nav className="desktop-nav" aria-label="ناوبری دسکتاپ">
            <button type="button" className={screen === "home" ? "active" : ""} onClick={() => setScreen("home")}>
              <Home size={15} aria-hidden="true" />
              <span>خانه</span>
            </button>
            <button type="button" className={screen === "quick" ? "active" : ""} onClick={() => setScreen("quick")}>
              <Zap size={15} aria-hidden="true" />
              <span>سریع</span>
            </button>
            <button type="button" className={screen === "fridge" ? "active" : ""} onClick={() => setScreen("fridge")}>
              <Refrigerator size={15} aria-hidden="true" />
              <span>یخچال</span>
            </button>
            <button type="button" className={screen === "planner" ? "active" : ""} onClick={() => setScreen("planner")}>
              <CalendarDays size={15} aria-hidden="true" />
              <span>برنامه</span>
            </button>
            <button type="button" className={screen === "profile" ? "active" : ""} onClick={() => setScreen("profile")}>
              <User size={15} aria-hidden="true" />
              <span>پروفایل</span>
            </button>
            <button type="button" className="desktop-ai-btn" onClick={() => setAiDrawer(true)}>
              <Sparkles size={15} aria-hidden="true" />
              <span>دستیار هوشمند</span>
            </button>
          </nav>
        </div>
      </header>

      <main id="app-main">
        {(screen === "restaurants" || screen === "gathering") && (
          <div className="sub-back-bar">
            <button type="button" className="btn-ghost btn-small" onClick={() => setScreen("home")}>
              → بازگشت به خانه
            </button>
          </div>
        )}
        {screen === "home" && (
          <HomeScreen
            fridgeCount={store.fridgeItems.length}
            hasProfile={hasProfileData}
            location={store.profile.location}
            weather={weather}
            onGoto={goto}
            onFindRestaurants={() => {
              setRestaurantTypes(["restaurant", "fast_food", "cafe"]);
              setRestaurantSubtitle("");
              setScreen("restaurants");
            }}
            onOpenAssistant={() => setAiDrawer(true)}
          />
        )}

        {screen === "condition" && <ConditionScreen onSubmit={submitCondition} profile={store.profile} />}

        {screen === "results" && resultsState && resultsView && (
          <ResultsScreen
            subtitle={resultsState.condition.meal ? `پیشنهاد برای ${MEAL_LABELS[resultsState.condition.meal as keyof typeof MEAL_LABELS]}` : "پیشنهادهای امروز شما"}
            entries={resultsView.page}
            totalLeft={resultsView.totalLeft}
            feedback={store.feedback}
            budgetIgnored={resultsView.budgetIgnored}
            sourceLabel={resultsState.sourceLabel}
            condition={resultsState.condition}
            onFeedback={handleFeedback}
            onMore={() => setResultsState((s) => s ? { ...s, offset: s.offset + PAGE_SIZE } : s)}
            onFindRestaurants={findRestaurantsForFood}
            onBack={() => setScreen("condition")}
          />
        )}

        {screen === "quick" && (
          <QuickScreen
            entries={quickView?.page || []}
            loading={quickLoading}
            sourceLabel={quickState?.sourceLabel || ""}
            budgetIgnored={Boolean(quickState?.budgetIgnored)}
            hasQuery={Boolean(quickState)}
            feedback={store.feedback}
            totalLeft={quickView?.totalLeft || 0}
            onSubmit={submitQuick}
            onFeedback={handleFeedback}
            onMore={() => setQuickState((s) => s ? { ...s, offset: s.offset + PAGE_SIZE } : s)}
            onFindRestaurants={findRestaurantsForFood}
          />
        )}

        {screen === "fridge" && (
          <FridgeScreen
            profile={store.profile}
            fridgeItems={store.fridgeItems}
            feedback={store.feedback}
            addItem={addFridgeItem}
            removeItem={removeFridgeItem}
            updateItem={updateFridgeItem}
            toast={toast}
          />
        )}

        {screen === "planner" && (
          <PlannerScreen
            plan={store.plan}
            profile={store.profile}
            feedback={store.feedback}
            fridgeItems={store.fridgeItems}
            shopChecked={store.shopChecked}
            onGenerate={handleGeneratePlan}
            onReroll={handleReroll}
            onShopCheck={(name, checked) =>
              setStore((s) => ({ ...s, shopChecked: { ...s.shopChecked, [name]: checked } }))
            }
            onAddFridge={(name) => {
              const added = addFridgeItem(name);
              toast(added ? `«${name}» به یخچال اضافه شد ✓` : "این ماده قبلاً در یخچال ثبت شده است");
            }}
            onCopyShopping={handleCopyShopping}
            onOpenProfile={() => setScreen("profile")}
          />
        )}

        {screen === "gathering" && (
          <GatheringScreen
            profile={store.profile}
            feedback={store.feedback}
            onBack={() => setScreen("home")}
          />
        )}

        {screen === "profile" && (
          <ProfileScreen
            profile={store.profile}
            onChange={patchProfile}
            onFeedbackClear={() => {
              setFeedbackState(() => ({ liked: [], disliked: [], rejectedThisSession: [] }));
              toast("پسندها و نپسندها پاک شد");
            }}
            feedbackCount={{ liked: store.feedback.liked.length, disliked: store.feedback.disliked.length }}
            toast={toast}
          />
        )}

        {screen === "restaurants" && (
          <RestaurantsScreen
            location={store.profile.location}
            setLocation={setLocation}
            subtitle={restaurantSubtitle}
            initialTypes={restaurantTypes}
            toast={toast}
          />
        )}
      </main>

      {!aiDrawer && (
        <button type="button" className="ai-fab" onClick={() => setAiDrawer(true)} aria-label="دستیار هوشمند">
          <Sparkles size={22} strokeWidth={2.2} aria-hidden="true" />
        </button>
      )}

      <nav className="tab-bar" aria-label="ناوبری اصلی">
        <button type="button" className={screen === "home" ? "active" : ""} onClick={() => setScreen("home")}>
          <Home size={20} strokeWidth={screen === "home" ? 2.4 : 1.9} aria-hidden="true" />
          <span>خانه</span>
        </button>
        <button type="button" className={screen === "quick" ? "active" : ""} onClick={() => setScreen("quick")}>
          <Zap size={20} strokeWidth={screen === "quick" ? 2.4 : 1.9} aria-hidden="true" />
          <span>سریع</span>
        </button>
        <button type="button" className={screen === "fridge" ? "active" : ""} onClick={() => setScreen("fridge")}>
          <Refrigerator size={20} strokeWidth={screen === "fridge" ? 2.4 : 1.9} aria-hidden="true" />
          <span>یخچال</span>
        </button>
        <button type="button" className={screen === "planner" ? "active" : ""} onClick={() => setScreen("planner")}>
          <CalendarDays size={20} strokeWidth={screen === "planner" ? 2.4 : 1.9} aria-hidden="true" />
          <span>برنامه</span>
        </button>
        <button type="button" className={screen === "profile" ? "active" : ""} onClick={() => setScreen("profile")}>
          <User size={20} strokeWidth={screen === "profile" ? 2.4 : 1.9} aria-hidden="true" />
          <span>پروفایل</span>
        </button>
      </nav>

      <ServiceWorkerRegister />

      <AiAssistant
        open={aiDrawer}
        onClose={() => setAiDrawer(false)}
        profile={store.profile}
        contextSummary={contextSummary}
      />

      <Toast message={toastMsg} />
    </div>
  );
}

