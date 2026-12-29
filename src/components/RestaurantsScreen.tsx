"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { hasGeolocation, gpsErrorHint, requestPosition } from "@/lib/gps";
import type { AppLocation, RealRestaurant } from "@/lib/types";
import { RestaurantCard } from "./RestaurantCard";
import { LocationPicker } from "./LocationPicker";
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
  const [manualOpen, setManualOpen] = useState(!location?.coords);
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

  function handlePickedLocation(loc: AppLocation) {
    setLocation(loc);
    setManualOpen(false);
    setGpsHint("");
    autoFetched.current = true;
    toast(`موقعیت روی «${loc.city || loc.label}» تنظیم شد`);
    if (loc.coords) {
      void fetchRestaurantsWith(loc.coords.lat, loc.coords.lng);
    }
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

  return (
    <section id="screen-restaurants" className="screen active" aria-label="رستوران‌های نزدیک">
      <div className="screen-header">
        <h2>🍴 رستوران‌های نزدیک</h2>
      </div>
      <p className="screen-subtitle">
        جست‌وجوی واقعی رستوران‌ها، فست‌فودها و کافه‌های اطراف بر اساس داده‌ی OpenStreetMap.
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
          <LocationPicker onSelect={handlePickedLocation} />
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
