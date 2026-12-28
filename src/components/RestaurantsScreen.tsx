"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IRAN_PROVINCES } from "@/lib/cities";
import { hasGeolocation, gpsErrorHint, requestPosition } from "@/lib/gps";
import type { AppLocation, RealRestaurant } from "@/lib/types";
import { RestaurantCard } from "./RestaurantCard";
import { Spinner, EmptyState, ErrorBanner, Chip } from "./ui";
import { faNum } from "./FoodCard";

interface Props {
  location: AppLocation | null;
  setLocation: (loc: AppLocation) => void;
  subtitle: string;
  initialTypes?: string[];
  toast: (m: string) => void;
}

type FetchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done" };

const TYPE_OPTIONS = [
  { value: "restaurant", label: "🍽️ رستوران" },
  { value: "fast_food", label: "🍔 فست‌فود" },
  { value: "cafe", label: "☕ کافه" },
];

export function RestaurantsScreen({ location, setLocation, subtitle, initialTypes, toast }: Props) {
  const [radius, setRadius] = useState(1500);
  const [types, setTypes] = useState<string[]>(initialTypes && initialTypes.length ? initialTypes : ["restaurant", "fast_food"]);
  const [state, setState] = useState<FetchState>({ status: "idle" });
  const [items, setItems] = useState<RealRestaurant[]>([]);
  const [source, setSource] = useState("");
  const [fetchedAt, setFetchedAt] = useState("");
  const [gpsBusy, setGpsBusy] = useState(false);
  const [gpsHint, setGpsHint] = useState("");
  const [manualOpen, setManualOpen] = useState(false);
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [neighQuery, setNeighQuery] = useState("");
  const [neighResults, setNeighResults] = useState<{ name: string; displayName: string; lat: number; lng: number }[] | null>(null);
  const [neighBusy, setNeighBusy] = useState(false);
  const autoFetched = useRef(false);

  const coords = location?.coords;

  const fetchRestaurants = useCallback(async () => {
    if (!coords) return;
    setState({ status: "loading" });
    try {
      const params = new URLSearchParams({
        lat: String(coords.lat),
        lng: String(coords.lng),
        radius: String(radius),
        types: types.join(","),
      });
      const res = await fetch(`/api/restaurants/nearby?${params}`);
      const j = await res.json();
      if (!j.ok) {
        setState({ status: "error", message: j.error || "جست‌وجوی رستوران‌ها ناموفق بود" });
        return;
      }
      setItems(j.items);
      setSource(j.source);
      setFetchedAt(j.fetchedAt);
      setState({ status: "done" });
    } catch {
      setState({ status: "error", message: "ارتباط با سرور برقرار نشد" });
    }
  }, [coords, radius, types]);

  // تغییر فیلترها → داده‌ی کش‌شده دوباره گرفته می‌شود (سرور کش دارد)
  useEffect(() => {
    if (coords && autoFetched.current) fetchRestaurants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [radius, types.join(",")]);

  async function startGps() {
    if (!hasGeolocation()) {
      setGpsHint("مرورگر شما پشتیبانی از GPS ندارد؛ لطفاً موقعیت را دستی انتخاب کنید");
      setManualOpen(true);
      return;
    }
    setGpsHint("");
    setGpsBusy(true);
    const out = await requestPosition();
    if (!out.position) {
      setGpsBusy(false);
      const msg = gpsErrorHint(out.error);
      setGpsHint(msg);
      toast("دریافت موقعیت ناموفق بود — راهنمای زیر را ببینید");
      setManualOpen(true);
      return;
    }
    const { latitude, longitude } = out.position.coords;
    // برچسب شهر/محله با reverse geocoding واقعی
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
      } else {
        label = `موقعیت فعلی (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`;
      }
    } catch {
      label = `موقعیت فعلی (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`;
    }
    setLocation({
      mode: "gps",
      coords: { lat: latitude, lng: longitude },
      province: provinceName,
      city: cityName,
      label,
      resolvedAt: new Date().toISOString(),
    });
    setGpsBusy(false);
    setGpsHint("");
    toast("موقعیت شما ثبت شد");
    autoFetched.current = true;
    // جست‌وجو با مختصات جدید
    setState({ status: "loading" });
    try {
      const res = await fetch(`/api/restaurants/nearby?lat=${latitude}&lng=${longitude}&radius=${radius}&types=${types.join(",")}`);
      const j = await res.json();
      if (j.ok) {
        setItems(j.items);
        setSource(j.source);
        setFetchedAt(j.fetchedAt);
        setState({ status: "done" });
      } else setState({ status: "error", message: j.error || "خطا" });
    } catch {
      setState({ status: "error", message: "ارتباط با سرور برقرار نشد" });
    }
  }

  async function searchNeighborhood() {
    if (!city || !neighQuery.trim()) return;
    const c = IRAN_PROVINCES.find((p) => p.name === province)?.cities.find((x) => x.name === city);
    if (!c) return;
    setNeighBusy(true);
    try {
      const res = await fetch(`/api/geo/search?q=${encodeURIComponent(neighQuery.trim())}&lat=${c.lat}&lng=${c.lng}&spanKm=15`);
      const j = await res.json();
      if (j.ok) setNeighResults(j.places);
      else setNeighResults([]);
    } catch {
      setNeighResults([]);
    } finally {
      setNeighBusy(false);
    }
  }

  function useCityCoords() {
    const c = IRAN_PROVINCES.find((p) => p.name === province)?.cities.find((x) => x.name === city);
    if (!c) return;
    setLocation({
      mode: "manual",
      province,
      city,
      neighborhood: "",
      label: `${province}، ${city}`,
      coords: { lat: c.lat, lng: c.lng },
      resolvedAt: new Date().toISOString(),
    });
    autoFetched.current = true;
    setManualOpen(false);
    fetchRestaurantsWith(c.lat, c.lng);
  }

  function useNeighborhood(n: { name: string; lat: number; lng: number }) {
    setLocation({
      mode: "manual",
      province,
      city,
      neighborhood: n.name,
      label: `${province}، ${city}، ${n.name}`,
      coords: { lat: n.lat, lng: n.lng },
      resolvedAt: new Date().toISOString(),
    });
    autoFetched.current = true;
    setManualOpen(false);
    setNeighResults(null);
    fetchRestaurantsWith(n.lat, n.lng);
  }

  async function fetchRestaurantsWith(lat: number, lng: number) {
    setState({ status: "loading" });
    try {
      const res = await fetch(`/api/restaurants/nearby?lat=${lat}&lng=${lng}&radius=${radius}&types=${types.join(",")}`);
      const j = await res.json();
      if (j.ok) {
        setItems(j.items);
        setSource(j.source);
        setFetchedAt(j.fetchedAt);
        setState({ status: "done" });
      } else setState({ status: "error", message: j.error || "خطا" });
    } catch {
      setState({ status: "error", message: "ارتباط با سرور برقرار نشد" });
    }
  }

  const citiesOfProvince = province ? IRAN_PROVINCES.find((p) => p.name === province)!.cities : [];

  return (
    <section id="screen-restaurants" className="screen active" aria-label="رستوران‌های نزدیک">
      <div className="screen-header">
        <h2>🍴 رستوران‌های نزدیک</h2>
      </div>
      <p className="screen-subtitle">
        جست‌وجوی واقعی بر اساس داده‌ی OpenStreetMap. منو و قیمت رستوران‌ها در این نسخه نمایش داده
        نمی‌شود چون منبع رسمی و مجازی برایشان وجود ندارد.
      </p>

      {/* موقعیت */}
      <div className="field">
        <label>موقعیت جست‌وجو</label>
        <div className="chip-row">
          <button type="button" className="btn-ghost" onClick={startGps} disabled={gpsBusy}>
            {gpsBusy ? "📍 در حال دریافت…" : "📍 موقعیت فعلی من (GPS)"}
          </button>
          <button type="button" className="btn-ghost" onClick={() => setManualOpen((v) => !v)}>
            🗺️ انتخاب دستی استان/شهر
          </button>
        </div>
        <p className="location-status">
          {location ? `موقعیت انتخابی: ${location.label}` : "هنوز موقعیتی انتخاب نشده"}
          {location?.resolvedAt ? ` · ${new Date(location.resolvedAt).toLocaleString("fa-IR")}` : ""}
        </p>
        {gpsHint && <p className="gps-hint">{gpsHint}</p>}

        {manualOpen && (
          <div className="location-picker" style={{ background: "var(--surface)", border: "1px solid var(--sand)", borderRadius: 14, padding: 12 }}>
            <select
              value={province}
              onChange={(e) => {
                setProvince(e.target.value);
                setCity("");
                setNeighResults(null);
              }}
              aria-label="استان"
            >
              <option value="">— استان را انتخاب کنید —</option>
              {IRAN_PROVINCES.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              disabled={!province}
              aria-label="شهر"
            >
              <option value="">— شهر را انتخاب کنید —</option>
              {citiesOfProvince.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <button type="button" className="btn-secondary" onClick={useCityCoords} disabled={!city}>
              جست‌وجوی رستوران‌ها در «{city || "شهر"}»
            </button>
            <div style={{ display: "flex", gap: 6 }}>
              <input
                type="text"
                placeholder="🔍 جست‌وجوی محله یا مکان در شهر (مثل: ونک)"
                value={neighQuery}
                onChange={(e) => setNeighQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && searchNeighborhood()}
                disabled={!city}
              />
              <button type="button" className="btn-secondary" style={{ width: "auto" }} onClick={searchNeighborhood} disabled={!city || neighBusy}>
                {neighBusy ? "…" : "جست‌وجو"}
              </button>
            </div>
            {neighResults && neighResults.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {neighResults.slice(0, 8).map((n, i) => (
                  <button key={i} type="button" className="btn-ghost" style={{ textAlign: "right" }} onClick={() => useNeighborhood(n)}>
                    📍 {n.name} — {n.displayName.split("،").slice(1, 3).join("، ")}
                  </button>
                ))}
              </div>
            )}
            {neighResults && neighResults.length === 0 && (
              <p className="empty-state" style={{ padding: "10px" }}>
                مکانی با این نام در این شهر پیدا نشد.
              </p>
            )}
          </div>
        )}
      </div>

      {/* شعاع و انواع */}
      <div className="field" style={{ marginTop: 14 }}>
        <div className="radius-row">
          <input
            type="range"
            min={500}
            max={5000}
            step={250}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            aria-label="شعاع جست‌وجو"
          />
          <span className="radius-value">
            شعاع: {radius < 1000 ? `${faNum(radius)} م` : `${faNum((radius / 1000).toFixed(1))} کیلومتر`}
          </span>
        </div>
        <div className="chip-row">
          {TYPE_OPTIONS.map((t) => (
            <Chip
              key={t.value}
              selected={types.includes(t.value)}
              onClick={() =>
                setTypes((prev) =>
                  prev.includes(t.value) ? prev.filter((x) => x !== t.value) || [t.value] : [...prev, t.value]
                )
              }
            >
              {t.label}
            </Chip>
          ))}
        </div>
        <button
          type="button"
          className="btn-primary"
          disabled={!coords || state.status === "loading"}
          onClick={fetchRestaurants}
        >
          {coords ? "🍴 جست‌وجوی رستوران‌های واقعی" : "ابتدا موقعیت را انتخاب کنید"}
        </button>
      </div>

      {subtitle && <p className="screen-subtitle" style={{ marginTop: 12 }}>{subtitle}</p>}

      {/* نتایج */}
      {state.status === "loading" && <Spinner text="در حال جست‌وجوی داده‌ی واقعی نقشه…" />}
      {state.status === "error" && <ErrorBanner message={state.message} onRetry={coords ? fetchRestaurants : undefined} />}
      {state.status === "done" && (
        <>
          {items.length === 0 ? (
            <EmptyState text={`در شعاع ${faNum(radius / 1000)} کیلومتری مکان انتخابی، مکانی از این نوع در داده‌ی OpenStreetMap ثبت نشده است. شعاع را بیشتر کنید یا نوع‌ها را تغییر دهید.`} />
          ) : (
            <>
              <div className="card-list">
                {items.map((r) => (
                  <RestaurantCard key={r.id} rest={r} />
                ))}
              </div>
              <p className="attr-line">
                داده‌ی مکانی از {source} — © OpenStreetMap contributors (ODbL) · زمان دریافت:{" "}
                {new Date(fetchedAt).toLocaleString("fa-IR")}.
                <br />
                حضور یک مکان در OpenStreetMap اثبات نمی‌کند که هنوز فعال است؛ پیش از مراجعه صحت را
                بررسی کنید.
              </p>
            </>
          )}
        </>
      )}
      {state.status === "idle" && !coords && (
        <EmptyState text="برای شروع، با GPS موقعیت بگیرید یا شهر را دستی انتخاب کنید." />
      )}
    </section>
  );
}
