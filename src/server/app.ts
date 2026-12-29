import express, { type Request, type Response } from "express";
import { z } from "zod";
import { getAiStatusAsync, aiChatReply, aiChatStream, aiFridgeIdeas, aiParseCondition, aiRecognizeFoodImage } from "./ai.js";
import { cacheGet, cacheSet, TTL } from "./cache.js";
import { getNearbyRestaurants, nominatimReverse, searchPlacesNear } from "./osm.js";
import { clientKey, LIMITS, rateLimit } from "./ratelimit.js";
import { parseQuickText } from "../lib/parser.js";
import { canonIngredient, isKnownIngredient } from "../lib/matching.js";
import { INGREDIENT_BY_ID } from "../lib/ingredients.js";
import { wmoDescribe, weatherMoodOf, type WeatherNow } from "../lib/weather.js";

const WEATHER_TTL = 15 * 60 * 1000;
const ALLOWED_RESTAURANT_TYPES = ["restaurant", "fast_food", "cafe"] as const;

function ok(res: Response, data: Record<string, unknown>) {
  return res.json({ ok: true, ...data });
}

function fail(
  res: Response,
  status: number,
  message: string,
  extra: Record<string, unknown> = {}
) {
  return res.status(status).json({ ok: false, error: message, ...extra });
}

function tooMany(res: Response, retryAfterSec: number) {
  res.setHeader("Retry-After", String(retryAfterSec));
  return res.status(429).json({
    ok: false,
    error: `درخواست‌های شما زیاد است؛ ${retryAfterSec} ثانیه دیگر دوباره تلاش کنید.`,
  });
}

const profileSchema = z
  .object({
    allergies: z.array(z.string().max(40)).max(10).optional(),
    dietRestrictions: z.array(z.string().max(40)).max(10).optional(),
    favoriteFoods: z.array(z.string().max(40)).max(20).optional(),
    dislikedFoods: z.array(z.string().max(40)).max(20).optional(),
    goal: z.string().max(20).optional(),
    budget: z.number().nullable().optional(),
    locationLabel: z.string().max(120).optional(),
  })
  .partial();

const chatBodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1500),
      })
    )
    .min(1)
    .max(20),
  profile: profileSchema.optional(),
  contextSummary: z.string().max(400).optional(),
});

const fridgeIdeasSchema = z.object({
  fridgeItems: z.array(z.string().trim().min(1).max(40)).min(1).max(40),
  profile: profileSchema.optional(),
});

const parseConditionSchema = z.object({
  text: z.string().trim().min(2).max(500),
});

const recognizeFridgeSchema = z.object({
  image: z.string().trim().min(50).max(5_500_000),
});

const coordsSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});

const geoSearchSchema = coordsSchema.extend({
  q: z.string().trim().min(2).max(80),
  spanKm: z.coerce.number().min(1).max(50).optional(),
});

const restaurantsSchema = coordsSchema.extend({
  radius: z.coerce.number().min(200).max(5000).optional(),
  types: z.string().optional(),
});

export function createApiApp(): express.Express {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "geolocation=(self)");
    next();
  });

  app.use(express.json({ limit: "6mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    return res.json({ ok: true, status: "up", time: new Date().toISOString() });
  });

  app.get("/api/config", async (_req: Request, res: Response) => {
    const ai = await getAiStatusAsync();
    return ok(res, {
      version: "1.1.0",
      ai: {
        enabled: ai.enabled,
        provider: ai.provider,
        model: ai.model,
      },
      osm: {
        provider: "OpenStreetMap (Overpass/Nominatim)",
        license: "ODbL",
        attribution: "© OpenStreetMap contributors",
      },
    });
  });

  app.get("/api/weather", async (req: Request, res: Response) => {
    const rl = rateLimit(clientKey(req, "weather"), 30, LIMITS.osm.windowMs);
    if (!rl.allowed) return tooMany(res, rl.retryAfterSec);

    const parsed = coordsSchema.safeParse({
      lat: req.query.lat,
      lng: req.query.lng,
    });
    if (!parsed.success) return fail(res, 400, "مختصات نامعتبر است");

    const { lat, lng } = parsed.data;
    const key = `wx:${lat.toFixed(2)}:${lng.toFixed(2)}`;
    const cached = cacheGet<WeatherNow>(key);
    if (cached) return ok(res, { weather: cached, cached: true });

    try {
      const api = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
      const upstream = await fetch(api, { signal: AbortSignal.timeout(12000) });
      if (!upstream.ok) {
        return ok(res, {
          weather: null,
          note: "سرویس آب‌وهوا در دسترس نیست؛ این بخش مخفی می‌شود.",
        });
      }
      const j = (await upstream.json()) as {
        current?: {
          temperature_2m?: number;
          apparent_temperature?: number;
          relative_humidity_2m?: number;
          weather_code?: number;
          wind_speed_10m?: number;
        };
      };
      const c = j.current;
      if (
        !c ||
        typeof c.temperature_2m !== "number" ||
        typeof c.weather_code !== "number"
      ) {
        return ok(res, { weather: null, note: "داده‌ی آب‌وهوای کامل دریافت نشد." });
      }
      const d = wmoDescribe(c.weather_code);
      const weather: WeatherNow = {
        tempC: Math.round(c.temperature_2m),
        feelsLikeC: Math.round(c.apparent_temperature ?? c.temperature_2m),
        humidity: Math.round(c.relative_humidity_2m ?? 0),
        windKmh: Math.round(c.wind_speed_10m ?? 0),
        code: c.weather_code,
        desc: d.desc,
        emoji: d.emoji,
        mood: weatherMoodOf(c.temperature_2m),
        rainy: d.rainy,
        snowy: d.snowy,
        source: "Open-Meteo",
        fetchedAt: new Date().toISOString(),
      };
      cacheSet(key, weather, WEATHER_TTL);
      return ok(res, { weather, cached: false });
    } catch {
      return ok(res, { weather: null, note: "ارتباط با سرویس آب‌وهوا برقرار نشد." });
    }
  });

  app.get("/api/geo/reverse", async (req: Request, res: Response) => {
    const parsed = coordsSchema.safeParse({
      lat: req.query.lat,
      lng: req.query.lng,
    });
    if (!parsed.success) return fail(res, 400, "مختصات معتبر نیست");

    const rl = rateLimit(clientKey(req, "geo"), LIMITS.osm.limit, LIMITS.osm.windowMs);
    if (!rl.allowed) return tooMany(res, rl.retryAfterSec);

    const { lat, lng } = parsed.data;
    const key = `rev:${lat.toFixed(3)},${lng.toFixed(3)}`;
    const cached = cacheGet<Record<string, unknown>>(key);
    if (cached) return ok(res, { ...cached, cached: true });

    const result = await nominatimReverse(lat, lng);
    if (!result) {
      return fail(
        res,
        503,
        "سرویس نقشه موقتاً در دسترس نیست؛ می‌توانید موقعیت را دستی انتخاب کنید."
      );
    }
    cacheSet(key, result, TTL.geocode);
    return ok(res, { ...result, cached: false });
  });

  app.get("/api/geo/search", async (req: Request, res: Response) => {
    const parsed = geoSearchSchema.safeParse({
      q: req.query.q,
      lat: req.query.lat,
      lng: req.query.lng,
      spanKm: req.query.spanKm ?? undefined,
    });
    if (!parsed.success) return fail(res, 400, "پارامترهای جست‌وجو معتبر نیست");

    const rl = rateLimit(
      clientKey(req, "geo-search"),
      LIMITS.osm.limit,
      LIMITS.osm.windowMs
    );
    if (!rl.allowed) return tooMany(res, rl.retryAfterSec);

    const { q, lat, lng } = parsed.data;
    const spanKm = parsed.data.spanKm ?? 20;
    const places = await searchPlacesNear(q, lat, lng, spanKm);
    if (places === null) {
      return fail(
        res,
        503,
        "سرویس نقشه موقتاً در دسترس نیست؛ چند لحظه بعد دوباره تلاش کنید."
      );
    }
    return ok(res, {
      places,
      source: "OpenStreetMap (Nominatim)",
      fetchedAt: new Date().toISOString(),
    });
  });

  app.get("/api/restaurants/nearby", async (req: Request, res: Response) => {
    const parsed = restaurantsSchema.safeParse({
      lat: req.query.lat,
      lng: req.query.lng,
      radius: req.query.radius ?? undefined,
      types: req.query.types ?? undefined,
    });
    if (!parsed.success) return fail(res, 400, "پارامترهای موقعیت معتبر نیست");

    const rl = rateLimit(clientKey(req, "rest"), LIMITS.osm.limit, LIMITS.osm.windowMs);
    if (!rl.allowed) return tooMany(res, rl.retryAfterSec);

    const { lat, lng } = parsed.data;
    const radius = parsed.data.radius ?? 1500;
    const types = (parsed.data.types || "restaurant,fast_food,cafe")
      .split(",")
      .map((t) => t.trim())
      .filter((t): t is (typeof ALLOWED_RESTAURANT_TYPES)[number] =>
        (ALLOWED_RESTAURANT_TYPES as readonly string[]).includes(t)
      );
    if (!types.length) types.push("restaurant");

    try {
      const result = await getNearbyRestaurants(lat, lng, radius, types);
      return ok(res, {
        items: result.items,
        source: result.source,
        fallbackUsed: result.fallbackUsed,
        cached: result.cached,
        fetchedAt: result.fetchedAt,
        disclaimer:
          "حضور یک رستوران روی نقشه آنلاین اثبات نمی‌کند که هنوز فعال است؛ پیش از مراجعه صحت را بررسی کنید.",
      });
    } catch (e: unknown) {
      if (e instanceof Error && e.message === "OSM_UNAVAILABLE") {
        return fail(
          res,
          503,
          "در حال حاضر به داده‌ی نقشه دسترسی نداریم (سرویس موقتاً در دسترس نیست). هیچ داده‌ی جایگزین ساختگی نمایش داده نمی‌شود؛ کمی بعد دوباره تلاش کنید."
        );
      }
      return fail(res, 500, "خطای غیرمنتظره در جست‌وجوی رستوران‌ها");
    }
  });

  app.post("/api/ai/chat", async (req: Request, res: Response) => {
    const parsed = chatBodySchema.safeParse(req.body);
    if (!parsed.success) return fail(res, 400, "پیام‌های گفت‌وگو معتبر نیست");

    const rl = rateLimit(clientKey(req, "ai-chat"), LIMITS.ai.limit, LIMITS.ai.windowMs);
    if (!rl.allowed) return tooMany(res, rl.retryAfterSec);

    const profileInput = parsed.data.profile
      ? {
          allergies: parsed.data.profile.allergies,
          dietRestrictions: parsed.data.profile.dietRestrictions,
          favoriteFoods: parsed.data.profile.favoriteFoods,
          dislikedFoods: parsed.data.profile.dislikedFoods,
          goal: parsed.data.profile.goal as undefined,
          budget: parsed.data.profile.budget ?? undefined,
          locationLabel: parsed.data.profile.locationLabel,
        }
      : {};

    const result = await aiChatReply(
      parsed.data.messages,
      profileInput,
      parsed.data.contextSummary || ""
    );

    if (!result.ok || !result.data) {
      return fail(res, 503, result.error || "سرویس هوش مصنوعی پاسخ نداد؛ لطفاً دوباره تلاش کنید.");
    }

    return ok(res, { source: "ai", provider: "gemini", reply: result.data });
  });

  app.post("/api/ai/chat/stream", async (req: Request, res: Response) => {
    const parsed = chatBodySchema.safeParse(req.body);
    if (!parsed.success) return fail(res, 400, "پیام‌های گفت‌وگو معتبر نیست");

    const rl = rateLimit(clientKey(req, "ai-chat"), LIMITS.ai.limit, LIMITS.ai.windowMs);
    if (!rl.allowed) return tooMany(res, rl.retryAfterSec);

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    const profileInput = parsed.data.profile
      ? {
          allergies: parsed.data.profile.allergies,
          dietRestrictions: parsed.data.profile.dietRestrictions,
          favoriteFoods: parsed.data.profile.favoriteFoods,
          dislikedFoods: parsed.data.profile.dislikedFoods,
          goal: parsed.data.profile.goal as undefined,
          budget: parsed.data.profile.budget ?? undefined,
          locationLabel: parsed.data.profile.locationLabel,
        }
      : {};

    const result = await aiChatStream(
      parsed.data.messages,
      profileInput,
      parsed.data.contextSummary || "",
      (chunk) => {
        res.write(`data: ${JSON.stringify({ type: "delta", text: chunk })}\n\n`);
      }
    );

    if (!result.ok || !result.data) {
      res.write(
        `data: ${JSON.stringify({
          type: "error",
          error: result.error || "سرویس هوش مصنوعی پاسخ نداد؛ لطفاً دوباره تلاش کنید.",
        })}\n\n`
      );
    } else {
      res.write(`data: ${JSON.stringify({ type: "done", reply: result.data })}\n\n`);
    }
    res.end();
  });

  app.post("/api/ai/fridge-ideas", async (req: Request, res: Response) => {
    const parsed = fridgeIdeasSchema.safeParse(req.body);
    if (!parsed.success) return fail(res, 400, "مواد یخچال معتبر نیست (حداقل یک ماده)");

    const rl = rateLimit(clientKey(req, "ai-fridge"), LIMITS.ai.limit, LIMITS.ai.windowMs);
    if (!rl.allowed) return tooMany(res, rl.retryAfterSec);

    const result = await aiFridgeIdeas(
      parsed.data.fridgeItems,
      (parsed.data.profile || {}) as Record<string, never>
    );
    if (!result.ok || !result.data?.length) {
      return fail(res, 503, result.error || "پیشنهادی دریافت نشد؛ لطفاً دوباره تلاش کنید.");
    }
    return ok(res, { source: "ai", ideas: result.data });
  });

  app.post("/api/ai/parse-condition", async (req: Request, res: Response) => {
    const parsed = parseConditionSchema.safeParse(req.body);
    if (!parsed.success) {
      return fail(res, 400, "متن درخواست باید بین ۲ تا ۵۰۰ کاراکتر باشد");
    }

    const rl = rateLimit(clientKey(req, "ai-parse"), LIMITS.ai.limit, LIMITS.ai.windowMs);
    if (!rl.allowed) return tooMany(res, rl.retryAfterSec);

    const text = parsed.data.text;
    const ai = await getAiStatusAsync();
    const cacheKey = `parse:${ai.enabled}:${text}`;
    const cached = cacheGet<{ condition: unknown; source: string }>(cacheKey);
    if (cached) return ok(res, { ...cached, cached: true });

    if (ai.enabled) {
      const aiParsed = await aiParseCondition(text);
      if (aiParsed && (aiParsed.confidence ?? 0.5) >= 0.3) {
        const result = { condition: aiParsed, source: "ai" };
        cacheSet(cacheKey, result, TTL.aiParse);
        return ok(res, { ...result, cached: false });
      }
    }

    const condition = parseQuickText(text);
    const result = { condition, source: ai.enabled ? "rule-fallback" : "rule" };
    cacheSet(cacheKey, result, TTL.aiParse);
    return ok(res, { ...result, cached: false });
  });

  app.post("/api/ai/recognize-fridge", async (req: Request, res: Response) => {
    const parsed = recognizeFridgeSchema.safeParse(req.body);
    if (!parsed.success) {
      return fail(res, 400, "عکس نامعتبر یا بیش از حد بزرگ است (حداکثر ~۴ مگابایت)");
    }

    const rl = rateLimit(clientKey(req, "ai-vision"), 6, LIMITS.ai.windowMs);
    if (!rl.allowed) return tooMany(res, rl.retryAfterSec);

    if (!/^data:image\/(jpeg|png|webp|jpg|gif|bmp);base64,/i.test(parsed.data.image)) {
      return fail(res, 400, "فرمت عکس پشتیبانی نمی‌شود (jpg/png/webp/gif/bmp)");
    }

    const result = await aiRecognizeFoodImage(parsed.data.image);
    if (!result.ok || !result.data) {
      return fail(res, 503, result.error || "شناسایی مواد از عکس انجام نشد؛ لطفاً دوباره تلاش کنید.");
    }

    const matched = result.data.map((raw) => {
      const canon = canonIngredient(raw);
      const known = isKnownIngredient(raw) && INGREDIENT_BY_ID[canon];
      return {
        raw,
        id: known ? INGREDIENT_BY_ID[canon].id : raw,
        canonical: known ? INGREDIENT_BY_ID[canon].name : raw,
        known: Boolean(known),
        category: known ? INGREDIENT_BY_ID[canon].category : null,
      };
    });

    return ok(res, {
      source: "ai",
      items: result.data,
      matched,
      note: "تشخیص هوش مصنوعی ممکن است خطا داشته باشد؛ قبل از افزودن، لیست را بررسی کنید.",
    });
  });

  return app;
}
