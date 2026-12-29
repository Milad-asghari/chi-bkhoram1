import { GoogleGenAI } from "@google/genai";
import type { Profile } from "../lib/types.js";

export interface AiStatus {
  provider: "gemini" | "none";
  enabled: boolean;
  model: string;
}

// Fast default model (minimal/no thinking latency) with automatic fallback to gemini-helium.
const FAST_DEFAULT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-helium";
const CALL_TIMEOUT_MS = 25_000;

function getPrimaryModel(): string {
  return process.env.GEMINI_MODEL?.trim() || FAST_DEFAULT_MODEL;
}

function getAttemptModels(): string[] {
  const primary = getPrimaryModel();
  if (primary === FALLBACK_MODEL) {
    return [primary, primary, FAST_DEFAULT_MODEL];
  }
  return [primary, primary, FALLBACK_MODEL];
}

let cachedClient: { key: string; client: GoogleGenAI } | null = null;

function getClient(): GoogleGenAI | null {
  if (process.env.AI_DISABLED === "1") return null;
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedClient || cachedClient.key !== apiKey) {
    cachedClient = {
      key: apiKey,
      client: new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      }),
    };
  }
  return cachedClient.client;
}

export async function getAiStatusAsync(): Promise<AiStatus> {
  const client = getClient();
  if (!client) {
    return { provider: "none", enabled: false, model: getPrimaryModel() };
  }
  return {
    provider: "gemini",
    enabled: true,
    model: getPrimaryModel(),
  };
}

export interface AiCallResult<T> {
  ok: boolean;
  data: T | null;
  error?: string;
}

function formatGeminiError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err || "");
  if (/API_KEY_INVALID|invalid api key/i.test(msg)) {
    return "کلید API هوش مصنوعی معتبر نیست.";
  }
  if (/free tier is not available|project-unavailable/i.test(msg)) {
    return "سرویس Gemini برای این پروژه فعال نیست؛ لطفاً در Settings > Secrets (یا Vercel) کلید API دارای دسترسی یا billing فعال را تنظیم کنید.";
  }
  if (/PERMISSION_DENIED|403/i.test(msg)) {
    return "دسترسی به سرویس هوش مصنوعی مجاز نیست؛ لطفاً کلید API را بررسی کنید.";
  }
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(msg)) {
    return "سقف درخواست سرویس هوش مصنوعی موقتاً پر شده است؛ کمی بعد دوباره تلاش کنید.";
  }
  if (/timeout|DEADLINE_EXCEEDED/i.test(msg)) {
    return "پاسخ‌دهی سرویس هوش مصنوعی طول کشید؛ لطفاً دوباره تلاش کنید.";
  }
  return "در حال حاضر سرویس هوش مصنوعی پاسخ نداد؛ لطفاً دوباره تلاش کنید.";
}

function isFatalAuthError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || "");
  return /API_KEY_INVALID|invalid api key|free tier is not available|project-unavailable|PERMISSION_DENIED/i.test(
    msg
  );
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise.finally(() => {
      if (timer) clearTimeout(timer);
    }),
    new Promise<T>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Request timeout")), ms);
    }),
  ]);
}

async function runWithAttempts<T>(
  runner: (model: string, remainingMs: number) => Promise<T | null>,
  totalBudgetMs = 52_000
): Promise<T> {
  const models = getAttemptModels();
  const startedAt = Date.now();
  let lastErr: unknown = new Error("Empty response from model");

  for (let i = 0; i < models.length; i++) {
    const elapsed = Date.now() - startedAt;
    const budgetLeft = totalBudgetMs - elapsed;
    if (budgetLeft < 4_000) break;

    const perAttempt = Math.min(CALL_TIMEOUT_MS, budgetLeft);
    const model = models[i];
    try {
      const value = await withTimeout(runner(model, perAttempt), perAttempt);
      if (value !== null && value !== undefined && value !== "") {
        return value;
      }
      lastErr = new Error("Empty response from model");
    } catch (err) {
      lastErr = err;
      if (isFatalAuthError(err)) throw err;
    }

    if (i < models.length - 1) {
      await new Promise((r) => setTimeout(r, 250 * (i + 1)));
    }
  }
  throw lastErr;
}

function safeJsonParse<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const start = trimmed.search(/[[{]/);
    const end = Math.max(trimmed.lastIndexOf("}"), trimmed.lastIndexOf("]"));
    if (start === -1 || end <= start) return null;
    try {
      return JSON.parse(trimmed.slice(start, end + 1)) as T;
    } catch {
      return null;
    }
  }
}

export interface ParsedConditionDto {
  meal?: string;
  time?: number | null;
  budget?: number | null;
  cuisine?: string;
  weightPref?: "" | "light" | "normal" | "heavy";
  excludeToday?: string[];
  wantTerms?: string[];
  preferHealthy?: boolean;
  confidence?: number;
}

const PARSE_SYSTEM = `تو موتور تجزیه‌ی درخواست غذایی یک اپ فارسی هستی.
ورودی: جمله‌ی آزاد کاربر فارسی درباره‌ی اینکه الان چه غذایی می‌خواهد.
قواعد:
- «ارزون/ارزان» یعنی budget تا 150000 تومان.
- «بدون X»، «X دوست ندارم»، «X نمی‌خوام» → excludeToday.
- هر اسم غذا یا ماده‌ی مشخص (مرغ، قارچ، ماکارونی، سوپ، کباب...) که کاربر خواسته → wantTerms.
- عدد زیر X دقیقه → time؛ «X هزار تومان» → budget.
- اگر چیزی ذکر نشده null یا [] یا "" بگذار. حدس نزن.`;

export async function aiParseCondition(text: string): Promise<ParsedConditionDto | null> {
  const ai = getClient();
  if (!ai) return null;

  try {
    const j = await runWithAttempts(async (model) => {
      const interaction = await ai.interactions.create({
        model,
        input: text.slice(0, 500),
        system_instruction: PARSE_SYSTEM,
        generation_config: { thinking_level: "minimal" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              meal: {
                type: "string",
                enum: ["breakfast", "lunch", "dinner", "snack", ""],
              },
              time: { type: ["integer", "null"] },
              budget: { type: ["integer", "null"] },
              cuisine: { type: "string" },
              weightPref: {
                type: "string",
                enum: ["light", "normal", "heavy", ""],
              },
              excludeToday: { type: "array", items: { type: "string" } },
              wantTerms: { type: "array", items: { type: "string" } },
              preferHealthy: { type: "boolean" },
              confidence: { type: "number" },
            },
            required: [
              "meal",
              "time",
              "budget",
              "cuisine",
              "weightPref",
              "excludeToday",
              "wantTerms",
              "preferHealthy",
              "confidence",
            ],
          },
        },
      });
      return safeJsonParse<Record<string, unknown>>(interaction.output_text);
    }, 18_000);

    const validMeals = ["breakfast", "lunch", "dinner", "snack"];
    const meal = typeof j.meal === "string" && validMeals.includes(j.meal) ? j.meal : "";
    const time =
      typeof j.time === "number" && j.time > 0 && j.time <= 600
        ? Math.round(j.time)
        : null;
    const budget =
      typeof j.budget === "number" && j.budget > 0 ? Math.round(j.budget) : null;
    const cuisine = typeof j.cuisine === "string" ? j.cuisine.slice(0, 30) : "";
    const weightPref =
      typeof j.weightPref === "string" && ["light", "normal", "heavy"].includes(j.weightPref)
        ? (j.weightPref as "" | "light" | "normal" | "heavy")
        : "";

    return {
      meal,
      time,
      budget,
      cuisine,
      weightPref,
      excludeToday: Array.isArray(j.excludeToday)
        ? j.excludeToday.filter((x): x is string => typeof x === "string").slice(0, 10)
        : [],
      wantTerms: Array.isArray(j.wantTerms)
        ? j.wantTerms.filter((x): x is string => typeof x === "string").slice(0, 10)
        : [],
      preferHealthy: Boolean(j.preferHealthy),
      confidence: typeof j.confidence === "number" ? j.confidence : 0.8,
    };
  } catch (err) {
    console.warn("[ai] parse-condition failed:", err instanceof Error ? err.message : err);
    return null;
  }
}

export interface FridgeIdeaDto {
  name: string;
  why: string;
  haveIngredients: string[];
  missingIngredients: string[];
  prepTimeMin?: number;
}

const FRIDGE_SYSTEM = `تو یک سرآشپز ایرانی خلاق هستی. بر اساس مواد موجود کاربر دقیقاً ۳ ایده‌ی آشپزی خانگی پیشنهاد بده.
قواعد:
- فقط غذاهای خانگی واقعی و رایج ایرانی. اسم رستوران یا قیمت ذکر نکن.
- اگر کاربر محدودیت غذایی، آلرژی یا رژیم خاصی اعلام کرده، حتماً رعایت کن.
- مواد موجود کاربر را در haveIngredients و حداکثر ۲ ماده‌ی کمبود را در missingIngredients بگذار.
- همه‌ی متن‌ها به فارسی روان و کوتاه باشند.`;

export async function aiFridgeIdeas(
  fridgeNames: string[],
  profile: Partial<Profile>
): Promise<AiCallResult<FridgeIdeaDto[]>> {
  const ai = getClient();
  if (!ai) {
    return { ok: false, data: null, error: "سرویس هوش مصنوعی در دسترس نیست." };
  }

  const constraints: string[] = [];
  if (profile.allergies?.length) constraints.push(`آلرژی‌ها: ${profile.allergies.join("، ")}`);
  if (profile.dietRestrictions?.length)
    constraints.push(`محدودیت‌ها: ${profile.dietRestrictions.join("، ")}`);
  if (profile.dislikedFoods?.length)
    constraints.push(`دوست ندارد: ${profile.dislikedFoods.join("، ")}`);
  if (profile.goal) constraints.push(`هدف: ${profile.goal}`);

  try {
    const ideas = await runWithAttempts(async (model) => {
      const interaction = await ai.interactions.create({
        model,
        input: `مواد موجود: ${fridgeNames.join("، ")}\n${constraints.join("\n") || "محدودیت خاصی اعلام نشده"}`,
        system_instruction: FRIDGE_SYSTEM,
        generation_config: { thinking_level: "minimal" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              ideas: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    why: { type: "string" },
                    haveIngredients: { type: "array", items: { type: "string" } },
                    missingIngredients: { type: "array", items: { type: "string" } },
                    prepTimeMin: { type: "integer" },
                  },
                  required: ["name", "why", "haveIngredients", "missingIngredients", "prepTimeMin"],
                },
              },
            },
            required: ["ideas"],
          },
        },
      });
      const parsed = safeJsonParse<{ ideas?: unknown }>(interaction.output_text);
      return Array.isArray(parsed?.ideas) ? parsed.ideas : null;
    });

    const clean = ideas
      .filter(
        (i): i is Record<string, unknown> =>
          Boolean(i) &&
          typeof i === "object" &&
          typeof (i as Record<string, unknown>).name === "string" &&
          String((i as Record<string, unknown>).name).trim().length > 0 &&
          typeof (i as Record<string, unknown>).why === "string"
      )
      .slice(0, 3)
      .map((i) => ({
        name: String(i.name).slice(0, 80).trim(),
        why: String(i.why).slice(0, 300).trim(),
        haveIngredients: Array.isArray(i.haveIngredients)
          ? i.haveIngredients.map(String).slice(0, 15)
          : [],
        missingIngredients: Array.isArray(i.missingIngredients)
          ? i.missingIngredients.map(String).slice(0, 2)
          : [],
        prepTimeMin:
          typeof i.prepTimeMin === "number" ? Math.round(i.prepTimeMin) : undefined,
      }));

    return { ok: true, data: clean };
  } catch (err) {
    console.warn("[ai] fridge-ideas failed:", err instanceof Error ? err.message : err);
    return { ok: false, data: null, error: formatGeminiError(err) };
  }
}

const VISION_SYSTEM = `تو موتور دقیق شناسایی مواد غذایی هستی. عکس یخچال، کابینت یا مواد آشپزخانه را بررسی کن و همه‌ی مواد غذایی قابل تشخیص را به فارسی ساده و کوتاه نام ببر (مثلاً «گوجه»، «تخم‌مرغ»، «مرغ»، «سیب‌زمینی»، «خیار»، «پیاز»، «پنیر»).
حداکثر ۲۰ ماده برگردان. از نوشتن توضیح اضافه خودداری کن و فقط نام ساده هر ماده را در آرایه‌ی items بگذار. اگر هیچ ماده‌ی غذایی در عکس دیده نمی‌شود، آرایه‌ی items را خالی برگردان.`;

function extractItemsFallback(raw: string | undefined): string[] | null {
  if (!raw) return null;
  const parsedObj = safeJsonParse<{ items?: unknown }>(raw);
  if (parsedObj && Array.isArray(parsedObj.items)) {
    return parsedObj.items.filter((x): x is string => typeof x === "string");
  }
  const parsedArr = safeJsonParse<unknown[]>(raw);
  if (Array.isArray(parsedArr)) {
    return parsedArr.filter((x): x is string => typeof x === "string");
  }
  // Fallback if model returned plain Persian bullets or comma-separated items
  const cleaned = raw
    .replace(/```(?:json)?/gi, "")
    .replace(/```/g, "")
    .trim();
  if (!cleaned || cleaned.startsWith("{")) return null;
  const lines = cleaned
    .split(/[\n،,;]+/)
    .map((s) => s.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter((s) => s.length >= 2 && s.length <= 35 && !/هیچ|ماده.?ای|ندیدم|نیست/i.test(s));
  return lines.length > 0 ? lines : null;
}

export async function aiRecognizeFoodImage(
  base64DataUrl: string
): Promise<AiCallResult<string[]>> {
  const ai = getClient();
  if (!ai) {
    return { ok: false, data: null, error: "سرویس شناسایی تصویر در دسترس نیست." };
  }

  const match = base64DataUrl.match(
    /^data:(image\/(?:jpeg|jpg|png|webp|gif|bmp));base64,(.+)$/i
  );
  if (!match) {
    return { ok: false, data: null, error: "فرمت تصویر معتبر نیست." };
  }
  const mimeType = match[1].toLowerCase() === "image/jpg" ? "image/jpeg" : match[1].toLowerCase();
  const base64Data = match[2].replace(/\s+/g, "");

  try {
    const items = await runWithAttempts(async (model) => {
      const interaction = await ai.interactions.create({
        model,
        input: [
          {
            type: "image",
            mime_type: mimeType,
            data: base64Data,
          },
          {
            type: "text",
            text: "تمام مواد غذایی، سبزیجات، میوه‌ها، لبنیات، پروتئین‌ها و اقلام خوراکی داخل این عکس را به فارسی ساده لیست کن.",
          },
        ],
        system_instruction: VISION_SYSTEM,
        generation_config: { thinking_level: "minimal" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              items: { type: "array", items: { type: "string" } },
            },
            required: ["items"],
          },
        },
      });
      return extractItemsFallback(interaction.output_text);
    }, 52_000);

    const seen = new Set<string>();
    const clean: string[] = [];
    for (const raw of items) {
      const s = raw.trim().slice(0, 40);
      if (!s) continue;
      const key = s.replace(/[\u200c\s]+/g, "");
      if (seen.has(key)) continue;
      seen.add(key);
      clean.push(s);
      if (clean.length >= 20) break;
    }

    return { ok: true, data: clean };
  } catch (err) {
    console.warn("[ai] recognize-fridge failed:", err instanceof Error ? err.message : err);
    return { ok: false, data: null, error: formatGeminiError(err) };
  }
}

function buildChatContext(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  profile: Partial<Profile> & { locationLabel?: string },
  contextSummary: string
) {
  const profileLines: string[] = [];
  if (profile.allergies?.length) profileLines.push(`آلرژی‌ها: ${profile.allergies.join("، ")}`);
  if (profile.dietRestrictions?.length)
    profileLines.push(`محدودیت‌ها: ${profile.dietRestrictions.join("، ")}`);
  if (profile.favoriteFoods?.length)
    profileLines.push(`علاقه‌مندی‌ها: ${profile.favoriteFoods.join("، ")}`);
  if (profile.dislikedFoods?.length)
    profileLines.push(`دوست ندارد: ${profile.dislikedFoods.join("، ")}`);
  if (profile.goal) profileLines.push(`هدف غذایی: ${profile.goal}`);
  if (profile.budget) profileLines.push(`بودجه معمول: ${profile.budget} تومان`);
  const loc = profile.locationLabel || profile.location?.label;
  if (loc) profileLines.push(`موقعیت: ${loc}`);

  const systemInstruction = `تو «دستیار چی بخورم؟» هستی؛ به فارسی روان، بسیار کوتاه و کاربردی کمک می‌کنی کاربر تصمیم بگیرد چه بخورد.

قواعد:
- پاسخ را خیلی خلاصه، مستقیم و خوانا بنویس (۴ تا ۶ خط کوتاه).
- هیچ قیمت، رستوران یا منوی ساختگی نگو؛ اگر پرسیدند، بگو از بخش «رستوران‌های نزدیک» استفاده کنند.
- آلرژی‌ها و محدودیت‌های غذایی کاربر را همیشه رعایت کن.
- برای غذای خانگی، مواد لازم و مراحل کوتاه به‌همراه زمان تقریبی پخت بده.
${profileLines.length ? "\nپروفایل:\n" + profileLines.join("\n") : ""}${contextSummary ? "\nزمینه:\n" + contextSummary : ""}`;

  const recent = messages.slice(-8).map((m) => ({
    role: m.role,
    content: m.content.slice(0, 1200),
  }));

  const interactionInput =
    recent.length === 1
      ? recent[0].content
      : recent.map((m) =>
          m.role === "user"
            ? {
                type: "user_input" as const,
                content: [{ type: "text" as const, text: m.content }],
              }
            : {
                type: "model_output" as const,
                content: [{ type: "text" as const, text: m.content }],
              }
        );

  return { systemInstruction, interactionInput };
}

export async function aiChatReply(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  profile: Partial<Profile> & { locationLabel?: string },
  contextSummary: string
): Promise<AiCallResult<string>> {
  const ai = getClient();
  if (!ai) {
    return { ok: false, data: null, error: "سرویس هوش مصنوعی در دسترس نیست." };
  }

  const { systemInstruction, interactionInput } = buildChatContext(
    messages,
    profile,
    contextSummary
  );

  try {
    const reply = await runWithAttempts(async (model) => {
      const interaction = await ai.interactions.create({
        model,
        input: interactionInput,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "minimal" },
        store: false,
      });
      const text = interaction.output_text?.trim();
      return text || null;
    });

    return { ok: true, data: reply };
  } catch (err) {
    console.warn("[ai] chat failed:", err instanceof Error ? err.message : err);
    return { ok: false, data: null, error: formatGeminiError(err) };
  }
}

export async function aiChatStream(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  profile: Partial<Profile> & { locationLabel?: string },
  contextSummary: string,
  onDelta: (chunk: string) => void
): Promise<AiCallResult<string>> {
  const ai = getClient();
  if (!ai) {
    return { ok: false, data: null, error: "سرویس هوش مصنوعی در دسترس نیست." };
  }

  const { systemInstruction, interactionInput } = buildChatContext(
    messages,
    profile,
    contextSummary
  );

  const models = getAttemptModels();
  let lastErr: unknown = new Error("Empty response from model");
  const startedAt = Date.now();

  for (let i = 0; i < models.length; i++) {
    if (Date.now() - startedAt > 44_000) break;
    const model = models[i];
    let fullText = "";

    try {
      const stream = await withTimeout(
        ai.interactions.create({
          model,
          input: interactionInput,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: "minimal" },
          stream: true,
          store: false,
        }),
        CALL_TIMEOUT_MS
      );

      for await (const event of stream) {
        if (event.event_type === "step.delta" && event.delta.type === "text" && event.delta.text) {
          fullText += event.delta.text;
          onDelta(event.delta.text);
        }
      }

      if (fullText.trim()) {
        return { ok: true, data: fullText.trim() };
      }
      lastErr = new Error("Empty response from model");
    } catch (err) {
      lastErr = err;
      // If partial text already streamed out, do not restart a conflicting answer.
      if (fullText.trim()) {
        return { ok: true, data: fullText.trim() };
      }
      if (isFatalAuthError(err)) {
        return { ok: false, data: null, error: formatGeminiError(err) };
      }
    }

    if (i < models.length - 1) {
      await new Promise((r) => setTimeout(r, 200 * (i + 1)));
    }
  }

  console.warn("[ai] chat-stream failed:", lastErr instanceof Error ? lastErr.message : lastErr);
  return { ok: false, data: null, error: formatGeminiError(lastErr) };
}
