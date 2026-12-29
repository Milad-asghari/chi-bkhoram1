import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import { IRAN_PROVINCES } from "@/lib/cities";
import type { AppLocation } from "@/lib/types";

interface Props {
  onSelect: (loc: AppLocation) => void;
  submitLabel?: string;
}

const POPULAR_CITIES: Array<{ province: string; city: string; lat: number; lng: number }> = [
  { province: "تهران", city: "تهران", lat: 35.6892, lng: 51.389 },
  { province: "خراسان رضوی", city: "مشهد", lat: 36.2605, lng: 59.6168 },
  { province: "اصفهان", city: "اصفهان", lat: 32.6539, lng: 51.666 },
  { province: "فارس", city: "شیراز", lat: 29.5918, lng: 52.5837 },
  { province: "آذربایجان شرقی", city: "تبریز", lat: 38.0962, lng: 46.2738 },
  { province: "البرز", city: "کرج", lat: 35.84, lng: 50.939 },
];

export function LocationPicker({ onSelect, submitLabel }: Props) {
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [neighQuery, setNeighQuery] = useState("");
  const [neighResults, setNeighResults] = useState<
    Array<{ name: string; displayName: string; lat: number; lng: number }> | null
  >(null);
  const [neighBusy, setNeighBusy] = useState(false);

  const citiesOfProvince = province
    ? IRAN_PROVINCES.find((p) => p.name === province)?.cities ?? []
    : [];

  function pickCoords(
    prov: string,
    cityName: string,
    lat: number,
    lng: number,
    neighborhood = ""
  ) {
    onSelect({
      mode: "manual",
      province: prov,
      city: cityName,
      neighborhood,
      label: neighborhood ? `${prov}، ${cityName}، ${neighborhood}` : `${prov}، ${cityName}`,
      coords: { lat, lng },
      resolvedAt: new Date().toISOString(),
    });
  }

  function handleCitySubmit() {
    const c = citiesOfProvince.find((x) => x.name === city);
    if (!c) return;
    pickCoords(province, city, c.lat, c.lng);
  }

  async function searchNeighborhood() {
    if (!city || !neighQuery.trim()) return;
    const c = citiesOfProvince.find((x) => x.name === city);
    if (!c) return;
    setNeighBusy(true);
    try {
      const res = await fetch(
        `/api/geo/search?q=${encodeURIComponent(neighQuery.trim())}&lat=${c.lat}&lng=${c.lng}&spanKm=15`
      );
      const j = await res.json();
      setNeighResults(j.ok ? j.places : []);
    } catch {
      setNeighResults([]);
    } finally {
      setNeighBusy(false);
    }
  }

  return (
    <div className="loc-picker">
      <div className="loc-quick-wrap">
        <span className="loc-quick-title">انتخاب سریع شهرهای پرطرفدار:</span>
        <div className="loc-quick-grid">
          {POPULAR_CITIES.map((item) => (
            <button
              key={item.city}
              type="button"
              className="loc-quick-btn"
              onClick={() => pickCoords(item.province, item.city, item.lat, item.lng)}
            >
              <MapPin size={13} aria-hidden="true" />
              {item.city}
            </button>
          ))}
        </div>
      </div>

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
        onChange={(e) => {
          setCity(e.target.value);
          setNeighResults(null);
        }}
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

      <button
        type="button"
        className="btn-secondary"
        onClick={handleCitySubmit}
        disabled={!city}
      >
        {submitLabel || `انتخاب «${city || "شهر"}»`}
      </button>

      <div className="loc-search-row">
        <input
          type="text"
          placeholder="جست‌وجوی محله در شهر (مثل: ونک)"
          value={neighQuery}
          onChange={(e) => setNeighQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), void searchNeighborhood())}
          disabled={!city}
        />
        <button
          type="button"
          className="btn-ghost loc-search-btn"
          onClick={() => void searchNeighborhood()}
          disabled={!city || neighBusy || !neighQuery.trim()}
          aria-label="جست‌وجوی محله"
        >
          <Search size={15} aria-hidden="true" />
          {neighBusy ? "…" : "جست‌وجو"}
        </button>
      </div>

      {neighResults && neighResults.length > 0 && (
        <div className="loc-results">
          {neighResults.slice(0, 8).map((n, i) => (
            <button
              key={i}
              type="button"
              className="btn-ghost loc-result-item"
              onClick={() => pickCoords(province, city, n.lat, n.lng, n.name)}
            >
              <MapPin size={13} aria-hidden="true" />
              <span>
                {n.name}
                {n.displayName
                  ? ` — ${n.displayName.split("،").slice(1, 3).join("، ")}`
                  : ""}
              </span>
            </button>
          ))}
        </div>
      )}

      {neighResults && neighResults.length === 0 && (
        <p className="empty-state" style={{ padding: "8px", margin: 0 }}>
          مکانی با این نام در این شهر پیدا نشد.
        </p>
      )}
    </div>
  );
}
