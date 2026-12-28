import type { PriceQuote } from "../lib/types";
import { cacheGet, cacheSet } from "./cache";
import { validateExternalHttpsUrl } from "./urlSafety";

export interface PriceProvider {
  id: string;
  name: string;
  isEnabled(): boolean;
  getFoodPrice(foodKey: string): Promise<PriceQuote | null>;
}

class SnappfoodPartnerAdapter implements PriceProvider {
  id = "snappfood-partner";
  name = "اسنپ‌فود (API رسمی همکاری)";

  private getValidatedUrl(): string | null {
    const raw = process.env.SNAPPFOOD_PARTNER_API_URL?.trim();
    if (!raw) return null;
    return validateExternalHttpsUrl(raw);
  }

  isEnabled(): boolean {
    return Boolean(
      process.env.SNAPPFOOD_PARTNER_API_KEY?.trim() && this.getValidatedUrl()
    );
  }

  async getFoodPrice(foodKey: string): Promise<PriceQuote | null> {
    const baseUrl = this.getValidatedUrl();
    const apiKey = process.env.SNAPPFOOD_PARTNER_API_KEY?.trim();
    if (!baseUrl || !apiKey) return null;
    try {
      const target = new URL(baseUrl);
      target.searchParams.set("query", foodKey);
      const res = await fetch(target.toString(), {
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) return null;
      const j = (await res.json()) as { price?: unknown; currency?: unknown };
      if (typeof j?.price !== "number") return null;
      return {
        amount: j.price,
        currency: typeof j.currency === "string" ? j.currency : "IRT",
        source: this.name,
        sourceUrl: baseUrl,
        fetchedAt: new Date().toISOString(),
      };
    } catch {
      return null;
    }
  }
}

const PROVIDERS: PriceProvider[] = [new SnappfoodPartnerAdapter()];

export interface PriceStatus {
  enabledProviders: string[];
  totalProviders: number;
  note: string;
}

export function getPriceStatus(): PriceStatus {
  const enabled = PROVIDERS.filter((p) => p.isEnabled());
  return {
    enabledProviders: enabled.map((p) => p.name),
    totalProviders: PROVIDERS.length,
    note: enabled.length
      ? "قیمت‌ها از منابع رسمی متصل دریافت می‌شوند."
      : "هیچ منبع قیمت مجازی متصل نیست؛ نمایش قیمت صادقانه «در دسترس نیست» است تا از داده ساختگی استفاده نشود.",
  };
}

export interface FoodPriceResult {
  quotes: PriceQuote[];
  unavailable: boolean;
  message: string;
}

export async function getFoodPrices(foodKey: string): Promise<FoodPriceResult> {
  const key = `price:${foodKey}`;
  const cached = cacheGet<FoodPriceResult>(key);
  if (cached) return cached;
  const enabled = PROVIDERS.filter((p) => p.isEnabled());
  if (!enabled.length) {
    const result: FoodPriceResult = {
      quotes: [],
      unavailable: true,
      message: "قیمت در دسترس نیست",
    };
    cacheSet(key, result, 10 * 60 * 1000);
    return result;
  }
  const quotes: PriceQuote[] = [];
  for (const p of enabled) {
    const q = await p.getFoodPrice(foodKey);
    if (q) quotes.push(q);
  }
  const result: FoodPriceResult =
    quotes.length > 0
      ? { quotes, unavailable: false, message: "" }
      : { quotes: [], unavailable: true, message: "قیمت در دسترس نیست" };
  cacheSet(key, result, 10 * 60 * 1000);
  return result;
}
