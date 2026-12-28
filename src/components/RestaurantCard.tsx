import type { RealRestaurant } from "@/lib/types";
import { formatDistance } from "@/lib/scoring";
import { faNum } from "./FoodCard";

const TYPE_LABELS: Record<string, string> = {
  restaurant: "رستوران",
  fast_food: "فست‌فود",
  cafe: "کافه",
};

function safeHttpHref(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

function safeTelHref(raw?: string): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^\d+]/g, "");
  return cleaned.length >= 3 ? `tel:${cleaned}` : null;
}

export function RestaurantCard({ rest }: { rest: RealRestaurant }) {
  const safeOsmUrl = safeHttpHref(rest.osmUrl);
  const safeMapsUrl = safeHttpHref(rest.mapsUrl);
  const safeWebsite = safeHttpHref(rest.website);
  const safePhone = safeTelHref(rest.phone);

  return (
    <article className="restaurant-card">
      <div className="restaurant-top">
        <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800 }}>{rest.name}</h3>
        <span className="match-badge">
          {TYPE_LABELS[rest.type] || "مکان"} · {formatDistance(rest.distanceM)}
        </span>
      </div>
      {rest.cuisine && (
        <div className="food-meta">
          <span>{rest.cuisine.replace(/;/g, "، ").replace(/_/g, " ")}</span>
        </div>
      )}
      {rest.address && (
        <p className="food-ingredients">
          <strong>آدرس:</strong> {rest.address}
        </p>
      )}
      <div className="food-meta">
        {rest.openingHours && <span>🕒 {rest.openingHours}</span>}
        {rest.takeaway === "yes" && <span>🥡 ارسال/بیرون‌بر</span>}
      </div>
      <div className="restaurant-links">
        {safeOsmUrl && (
          <a href={safeOsmUrl} target="_blank" rel="noopener noreferrer">
            🗺️ روی نقشه
          </a>
        )}
        {safeMapsUrl && (
          <a href={safeMapsUrl} target="_blank" rel="noopener noreferrer">
            🧭 مسیریابی
          </a>
        )}
        {safeWebsite && (
          <a href={safeWebsite} target="_blank" rel="noopener noreferrer">
            🌐 وب‌سایت
          </a>
        )}
        {safePhone && rest.phone && (
          <a className="phone-link" href={safePhone}>
            ☎️ {faNum(rest.phone)}
          </a>
        )}
      </div>
      <p className="source-line">
        منبع: {rest.source} · زمان دریافت: {new Date(rest.fetchedAt).toLocaleString("fa-IR")}
      </p>
      <p className="source-line" style={{ color: "#8a6414" }}>
        منو و قیمت این رستوران در این نسخه از هیچ منبع رسمی قابل دریافت نیست و نمایش داده نمی‌شود.
      </p>
    </article>
  );
}
