/* ===========================================================
   کلاینت OpenStreetMap — «چی بخورم؟»
   منبع داده‌ی مکانی: OpenStreetMap (ODbL) — رایگان و مجاز.

   سیاست استفاده رعایت می‌شود:
   - User-Agent معتبر در همه‌ی درخواست‌ها
   - فاصله‌ی حداقل ~۱.۱ ثانیه بین درخواست‌های Nominatim
   - کش سمت سرور (۶ ساعت رستوران‌ها / ۲۴ ساعت جغرافیای شهری)
   - درخواست‌های منطقه‌ای کوچک (نه دانلود انبوه)

   منابع:
   1) Overpass API با failover بین چند سرور (برچسب‌های کامل)
   2) Nominatim به‌عنوان fallback (نام/آدرس فارسی واقعی)

   ⚠️ حضور در OpenStreetMap اثبات نمی‌کند که رستوران هنوز
   فعال است؛ این هشدار در رابط کاربری هم نمایش داده می‌شود.
   =========================================================== */

import { cacheGet, cacheSet, TTL } from "./cache.js";
import { haversineM } from "../lib/scoring.js";
import type { RealRestaurant } from "../lib/types.js";

const UA = "ChiBekhoram/1.0 (Iranian food assistant app; contact via app owner)";
const OVERPASS_MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://overpass.openstreetmap.ru/api/interpreter",
];

/* ---------- کنترل نرخ Nominatim (حداقل ۱.۱ ثانیه فاصله) ---------- */
let nominatimChain: Promise<unknown> = Promise.resolve();
function throttle<T>(fn: () => Promise<T>): Promise<T> {
  const run = nominatimChain.then(fn);
  nominatimChain = run.catch(() => undefined).then(() => new Promise((r) => setTimeout(r, 1100)));
  return run;
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 15000): Promise<Response> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      headers: { "User-Agent": UA, "Accept-Language": "fa", ...(init.headers || {}) },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(t);
  }
}

/* ---------- Overpass ---------- */

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

function buildOverpassQuery(lat: number, lng: number, radiusM: number, types: string[]): string {
  const typeRegex = types.join("|");
  const r = Math.min(Math.max(radiusM, 150), 6000);
  return `[out:json][timeout:25];
(
  node(around:${r},${lat},${lng})["amenity"~"^(${typeRegex})$"]["name"];
  way(around:${r},${lat},${lng})["amenity"~"^(${typeRegex})$"]["name"];
);
out center 60;`;
}

async function fetchOverpassFrom(
  mirror: string,
  query: string
): Promise<OverpassElement[] | null> {
  try {
    const res = await fetchWithTimeout(
      mirror,
      { method: "POST", body: new URLSearchParams({ data: query }) },
      30000
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { elements?: OverpassElement[] };
    return Array.isArray(json.elements) ? json.elements : null;
  } catch {
    return null;
  }
}

function elementToRestaurant(
  el: OverpassElement,
  userCoords: { lat: number; lng: number },
  fetchedAt: string
): RealRestaurant | null {
  const tags = el.tags || {};
  const name = (tags.name || "").trim();
  if (!name) return null;
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (lat == null || lng == null) return null;

  const amenity = tags.amenity || "restaurant";
  const addrParts = [
    tags["addr:city"],
    tags["addr:street"] ? `${tags["addr:street"]} ${tags["addr:housenumber"] || ""}`.trim() : "",
  ].filter(Boolean);
  const address = addrParts.join("، ") || undefined;

  const osmId = `${el.type}/${el.id}`;
  return {
    id: osmId,
    name,
    type: amenity,
    cuisine: tags.cuisine,
    lat,
    lng,
    distanceM: haversineM(userCoords, { lat, lng }),
    address,
    phone: tags.phone || tags["contact:phone"] || undefined,
    website: tags.website || tags["contact:website"] || undefined,
    openingHours: tags.opening_hours || undefined,
    takeaway: tags.takeaway,
    osmUrl: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=19/${lat}/${lng}`,
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    source: "OpenStreetMap (Overpass API)",
    fetchedAt,
  };
}

export async function overpassRestaurants(
  lat: number,
  lng: number,
  radiusM: number,
  types: string[]
): Promise<RealRestaurant[] | null> {
  const query = buildOverpassQuery(lat, lng, radiusM, types);
  for (const mirror of OVERPASS_MIRRORS) {
    const elements = await fetchOverpassFrom(mirror, query);
    if (elements === null) continue; // سرور پاسخ نداد — سرور بعدی
    const now = new Date().toISOString();
    const items = elements
      .map((el) => elementToRestaurant(el, { lat, lng }, now))
      .filter((x): x is RealRestaurant => x !== null)
      .sort((a, b) => a.distanceM - b.distanceM)
      .slice(0, 40);
    return items;
  }
  return null;
}

/* ---------- Nominatim ---------- */

export interface ReverseGeoResult {
  label: string;
  displayName: string;
  province?: string;
  city?: string;
  source: string;
  fetchedAt: string;
}

export async function nominatimReverse(lat: number, lng: number): Promise<ReverseGeoResult | null> {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=jsonv2&accept-language=fa&zoom=14`;
  try {
    return await throttle(async () => {
      const res = await fetchWithTimeout(url);
      if (!res.ok) return null;
      const j = await res.json();
      const a = j.address || {};
      const province = a.state || a.province || "";
      const city = a.city || a.town || a.village || a.county || a.suburb || "";
      const neighborhood = a.suburb || a.neighbourhood || a.quarter || "";
      const label = [neighborhood && city ? `${city}، ${neighborhood}` : city, province]
        .filter(Boolean)
        .join("، ") || j.display_name?.split("،").slice(-3).join("،") || "موقعیت شما";
      return {
        label,
        displayName: j.display_name || "",
        province: province || undefined,
        city: city || undefined,
        source: "OpenStreetMap (Nominatim)",
        fetchedAt: new Date().toISOString(),
      };
    });
  } catch {
    return null;
  }
}

export interface NominatimPoi {
  name: string;
  displayName: string;
  lat: number;
  lng: number;
  type: string;
  address?: Record<string, string>;
  extratags: Record<string, string>;
}

export async function nominatimSearch(
  q: string,
  opts: { viewbox?: string; bounded?: boolean; limit?: number; extraParams?: Record<string, string> } = {}
): Promise<NominatimPoi[] | null> {
  const params = new URLSearchParams({
    format: "jsonv2",
    "accept-language": "fa",
    limit: String(opts.limit ?? 20),
    addressdetails: "1",
    extratags: "1",
  });
  if (q) params.set("q", q);
  if (opts.viewbox) params.set("viewbox", opts.viewbox);
  if (opts.bounded) params.set("bounded", "1");
  for (const [k, v] of Object.entries(opts.extraParams || {})) params.set(k, v);
  try {
    return await throttle(async () => {
      const res = await fetchWithTimeout(`https://nominatim.openstreetmap.org/search?${params}`);
      if (!res.ok) return null;
      const arr = await res.json();
      if (!Array.isArray(arr)) return null;
      return arr.map((j: any) => ({
        name: j.name || "",
        displayName: j.display_name || "",
        lat: parseFloat(j.lat),
        lng: parseFloat(j.lon),
        type: j.type || "",
        address: j.address || {},
        extratags: j.extratags || {},
      }));
    });
  } catch {
    return null;
  }
}

/** fallback رستوران‌ها با Nominatim (وقتی همه‌ی سرورهای Overpass در دسترس نیستند) */
async function nominatimRestaurants(
  lat: number,
  lng: number,
  radiusM: number,
  types: string[]
): Promise<RealRestaurant[] | null> {
  // viewbox از شعاع جست‌وجو (با حاشیه)
  const dLat = (radiusM / 111000) * 1.2;
  const dLng = (radiusM / (111000 * Math.cos((lat * Math.PI) / 180))) * 1.2;
  const viewbox = `${lng + dLng},${lat + dLat},${lng - dLng},${lat - dLat}`;

  const collected: NominatimPoi[] = [];
  for (const t of types) {
    // جست‌وجوی ساخت‌یافته‌ی Nominatim: فقط amenity + viewbox (بدون q)
    const res = await nominatimSearch("", { viewbox, bounded: true, limit: 30, extraParams: { amenity: t } });
    if (res === null) return null; // سرویس قطع است
    collected.push(...res);
  }

  const now = new Date().toISOString();
  const seen = new Set<string>();
  const items: RealRestaurant[] = [];
  for (const p of collected) {
    if (!p.name || !isFinite(p.lat) || !isFinite(p.lng)) continue;
    const key = `${p.name}-${p.lat.toFixed(4)}-${p.lng.toFixed(4)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({
      id: `nominatim/${p.lat},${p.lng}`,
      name: p.name,
      type: types.includes(p.type) ? p.type : types[0],
      lat: p.lat,
      lng: p.lng,
      distanceM: haversineM({ lat, lng }, { lat: p.lat, lng: p.lng }),
      address:
        [
          p.address?.road ? `${p.address.road}${p.address?.house_number ? " " + p.address.house_number : ""}` : "",
          p.address?.neighbourhood || p.address?.suburb || "",
          p.address?.city || p.address?.town || p.address?.village || "",
        ]
          .filter(Boolean)
          .join("، ") ||
        p.displayName?.split("،").slice(1, 5).join("، ") ||
        undefined,
      phone: p.extratags?.phone || p.extratags?.["contact:phone"],
      website: p.extratags?.website || p.extratags?.["contact:website"],
      openingHours: p.extratags?.opening_hours,
      osmUrl: `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=19/${p.lat}/${p.lng}`,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`,
      source: "OpenStreetMap (Nominatim)",
      fetchedAt: now,
    });
  }
  return items.sort((a, b) => a.distanceM - b.distanceM).slice(0, 40);
}

/* ---------- سرویس اصلی رستوران‌های نزدیک ---------- */

export interface NearbyResult {
  items: RealRestaurant[];
  source: string;
  fallbackUsed: boolean;
  fetchedAt: string;
  cached: boolean;
}

export async function getNearbyRestaurants(
  lat: number,
  lng: number,
  radiusM: number,
  types: string[]
): Promise<NearbyResult> {
  // کلید کش: نقطه تا ~۱۰۰ متر گرد شده + شعاع + انواع
  const key = `rest:${lat.toFixed(3)},${lng.toFixed(3)}:${radiusM}:${types.join(",")}`;
  const cached = cacheGet<NearbyResult>(key);
  if (cached) return { ...cached, cached: true };

  const overpass = await overpassRestaurants(lat, lng, radiusM, types);
  if (overpass) {
    const result: NearbyResult = {
      items: overpass,
      source: "OpenStreetMap (Overpass API)",
      fallbackUsed: false,
      fetchedAt: new Date().toISOString(),
      cached: false,
    };
    cacheSet(key, result, TTL.restaurantsNearby);
    return result;
  }

  const nom = await nominatimRestaurants(lat, lng, radiusM, types);
  if (nom) {
    const result: NearbyResult = {
      items: nom,
      source: "OpenStreetMap (Nominatim — سرورهای Overpass پاسخگو نبودند)",
      fallbackUsed: true,
      fetchedAt: new Date().toISOString(),
      cached: false,
    };
    cacheSet(key, result, TTL.restaurantsNearby);
    return result;
  }

  throw new Error("OSM_UNAVAILABLE");
}

/* ---------- جست‌وجوی محله/مکان متن آزاد ---------- */

export interface PlaceSearchResult {
  name: string;
  displayName: string;
  lat: number;
  lng: number;
  type: string;
}

export async function searchPlacesNear(
  q: string,
  centerLat: number,
  centerLng: number,
  spanKm: number
): Promise<PlaceSearchResult[] | null> {
  const dLat = spanKm / 111;
  const dLng = spanKm / (111 * Math.cos((centerLat * Math.PI) / 180));
  const viewbox = `${centerLng + dLng},${centerLat + dLat},${centerLng - dLng},${centerLat - dLat}`;
  const res = await nominatimSearch(q, { viewbox, bounded: true, limit: 12 });
  if (res === null) return null;
  return res
    .filter((p) => p.name)
    .map((p) => ({
      name: p.name,
      displayName: p.displayName,
      lat: p.lat,
      lng: p.lng,
      type: p.type,
    }));
}
