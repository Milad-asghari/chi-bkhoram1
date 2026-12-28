import type { Profile } from "../lib/types";
import { validateExternalHttpsUrl } from "./urlSafety";

export type AiProvider = "gapgpt" | "openai-compatible" | "none";

export interface AiStatus {
  provider: AiProvider;
  enabled: boolean;
  model: string;
  label: string;
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content:
    | string
    | Array<
        | { type: "text"; text: string }
        | { type: "image_url"; image_url: { url: string } }
      >;
}

const DEFAULT_GAPGPT_BASE_URL = "https://api.gapgpt.ir/v1";
const DEFAULT_GAPGPT_MODEL = "gpt-4o-mini";
const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

interface ProviderConfig {
  provider: "gapgpt" | "openai-compatible";
  baseUrl: string;
  apiKey: string;
  model: string;
  visionModel: string;
  label: string;
}

function resolveProviderConfig(): ProviderConfig | null {
  if (process.env.AI_DISABLED === "1") return null;

  // 1) Primary provider: GapGPT (OpenAI-compatible Iranian gateway)
  const gapgptKey = process.env.GAPGPT_API_KEY?.trim();
  if (gapgptKey) {
    const rawBase = process.env.GAPGPT_BASE_URL?.trim() || DEFAULT_GAPGPT_BASE_URL;
    const baseUrl = validateExternalHttpsUrl(rawBase);
    if (baseUrl) {
      const model = process.env.GAPGPT_MODEL?.trim() || DEFAULT_GAPGPT_MODEL;
      return {
        provider: "gapgpt",
        baseUrl,
        apiKey: gapgptKey,
        model,
        visionModel: process.env.GAPGPT_VISION_MODEL?.trim() || model,
        label: "GapGPT",
      };
    }
  }

  // 2) Optional fallback: any OpenAI-compatible provider
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const openAiRawBase = process.env.OPENAI_BASE_URL?.trim();
  if (openAiKey && openAiRawBase) {
    const baseUrl = validateExternalHttpsUrl(openAiRawBase);
    if (baseUrl) {
      const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
      return {
        provider: "openai-compatible",
        baseUrl,
        apiKey: openAiKey,
        model,
        visionModel: model,
        label: "OpenAI-Compatible",
      };
    }
  }

  return null;
}

export async function getAiStatusAsync(): Promise<AiStatus> {
  const cfg = resolveProviderConfig();
  if (!cfg) {
    return { provider: "none", enabled: false, model: "", label: "" };
  }
  return {
    provider: cfg.provider,
    enabled: true,
    model: cfg.model,
    label: cfg.label,
  };
}

async function callChatCompletions(
  messages: ChatMessage[],
  opts?: { temperature?: number; maxTokens?: number; isVision?: boolean }
): Promise<string | null> {
  const cfg = resolveProviderConfig();
  if (!cfg) return null;

  try {
    const endpoint = `${cfg.baseUrl}/chat/completions`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: opts?.isVision ? cfg.visionModel : cfg.model,
        messages,
        temperature: opts?.temperature ?? 0.4,
        max_tokens: opts?.maxTokens ?? 900,
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!res.ok) {
      console.warn(`[ai] ${cfg.label} responded with HTTP ${res.status}`);
      return null;
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === "string" && content.trim() ? content.trim() : null;
  } catch (err) {
    const name = err instanceof Error ? err.name : "Error";
    console.warn(`[ai] ${cfg.label} request failed (${name})`);
    return null;
  }
}

function extractJson(text: string): Record<string, unknown> | null {
  if (!text) return null;
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fence ? fence[1] : text;
  const start = raw.search(/[[{]/);
  if (start === -1) return null;
  const end = Math.max(raw.lastIndexOf("}"), raw.lastIndexOf("]"));
  if (end <= start) return null;
  try {
    const parsed: unknown = JSON.parse(raw.slice(start, end + 1));
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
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
خروجی: فقط و فقط JSON معتبر بدون هیچ متن اضافه با این ساختار:
{
  "meal": "breakfast" | "lunch" | "dinner" | "snack" | "",
  "time": عدد دقیقه یا null,
  "budget": عدد تومان یا null,
  "cuisine": "ایرانی" | "فست‌فود" | "سالاد" | "دریایی" | "صبحانه‌ای" | "سالم" | "",
  "weightPref": "light" | "normal" | "heavy" | "",
  "excludeToday": [نام غذاهای موادی که کاربر نمی‌خواهد],
  "wantTerms": [نام غذاهای موادی که کاربر صریحاً خواسته],
  "preferHealthy": true/false,
  "confidence": 0 تا 1
}
قواعد:
- «ارزون/ارزان» یعنی budget تا 150000 تومان.
- «بدون X»، «X دوست ندارم»، «X نمی‌خوام» → excludeToday.
- هر اسم غذا یا ماده‌ی مشخص (مرغ، قارچ، ماکارونی، سوپ، کباب...) که کاربر خواسته → wantTerms.
- عدد زیر X دقیقه → time؛ «X هزار تومان» → budget.
- اگر چیزی ذکر نشده null یا [] بگذار. حدس نزن.`;

export async function aiParseCondition(text: string): Promise<ParsedConditionDto | null> {
  const out = await callChatCompletions(
    [
      { role: "system", content: PARSE_SYSTEM },
      { role: "user", content: text.slice(0, 500) },
    ],
    { temperature: 0.2, maxTokens: 400 }
  );
  const j = extractJson(out || "");
  if (!j) return null;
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
    confidence: typeof j.confidence === "number" ? j.confidence : 0.5,
  };
}

export interface FridgeIdeaDto {
  name: string;
  why: string;
  haveIngredients: string[];
  missingIngredients: string[];
  prepTimeMin?: number;
}

const FRIDGE_SYSTEM = `تو یک سرآشپز ایرانی خلاق هستی. بر اساس مواد موجود کاربر ۳ ایده‌ی آشپزی خانگی پیشنهاد بده.
خروجی: فقط JSON معتبر:
{"ideas":[{"name":"نام غذا","why":"یک جمله چرا با این شرایط خوب است","haveIngredients":[موادی که از لیست کاربر استفاده می‌شود],"missingIngredients":[حداکثر ۲ ماده که باید تهیه کند],"prepTimeMin":عدد دقیقه}]}
قواعد:
- فقط غذاهای خانگی واقعی و رایج ایرانی. اسم رستوران یا قیمت ذکر نکن.
- اگر کاربر محدودیت غذایی/آلرژی/گیاه‌خواری اعلام کرده، حتماً رعایت کن؛ غذای نقض‌کننده پیشنهاد نده.
- مواد از لیست کاربر ببر؛ ماده‌ای که در لیست نیست را در missingIngredients بگذار (حداکثر ۲).
- پاسخ فارسی باشد.`;

export async function aiFridgeIdeas(
  fridgeNames: string[],
  profile: Partial<Profile>
): Promise<FridgeIdeaDto[] | null> {
  const constraints: string[] = [];
  if (profile.allergies?.length) constraints.push(`آلرژی‌ها: ${profile.allergies.join("، ")}`);
  if (profile.dietRestrictions?.length)
    constraints.push(`محدودیت‌ها: ${profile.dietRestrictions.join("، ")}`);
  if (profile.dislikedFoods?.length)
    constraints.push(`دوست ندارد: ${profile.dislikedFoods.join("، ")}`);
  if (profile.goal) constraints.push(`هدف: ${profile.goal}`);

  const out = await callChatCompletions(
    [
      { role: "system", content: FRIDGE_SYSTEM },
      {
        role: "user",
        content: `مواد موجود: ${fridgeNames.join("، ")}\n${constraints.join("\n") || "محدودیت خاصی اعلام نشده"}`,
      },
    ],
    { temperature: 0.5, maxTokens: 700 }
  );

  const j = extractJson(out || "");
  const ideas = j?.ideas;
  if (!Array.isArray(ideas)) return null;

  return ideas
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
}

const VISION_SYSTEM = `تو موتور شناسایی مواد غذایی هستی. عکس (معمولاً یخچال یا مواد آشپزخانه) را ببین و فقط مواد غذایی قابل‌تشخیص را به فارسی لیست کن.
خروجی: فقط JSON معتبر:
{"items":["مرغ","تخم‌مرغ","شیر"]}
قواعد:
- فقط مواد غذایی خوراکی/آشپزی (نه ظرف، نه اسباب، نه انسان).
- نام‌های ساده و عمومی فارسی بگو (مثلاً «گوجه» نه «گوجه فرنگی ارگانیک»).
- حداکثر ۱۵ ماده. اگر عکس مواد غذایی ندارد، items خالی برگردان.`;

export async function aiRecognizeFoodImage(base64DataUrl: string): Promise<string[] | null> {
  const out = await callChatCompletions(
    [
      { role: "system", content: VISION_SYSTEM },
      {
        role: "user",
        content: [
          { type: "text", text: "مواد غذایی این عکس را لیست کن." },
          { type: "image_url", image_url: { url: base64DataUrl } },
        ],
      },
    ],
    { temperature: 0.2, maxTokens: 400, isVision: true }
  );

  const j = extractJson(out || "");
  if (!j || !Array.isArray(j.items)) return null;
  return j.items
    .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
    .map((x) => x.trim().slice(0, 40))
    .slice(0, 15);
}

export async function aiChatReply(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  profile: Partial<Profile> & { locationLabel?: string },
  contextSummary: string
): Promise<string | null> {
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

  const system = `تو «دستیار چی بخورم؟» هستی؛ به فارسی، خلاصه، دقیق و دوستانه کمک می‌کنی کاربر تصمیم بگیرد چه بخورد.

قواعد مهم:
- هیچ قیمت، رستوران یا منوی ساختگی ذکر نکن. اگر درباره قیمت یا رستوران خاص پرسیدند، توضیح بده که اطلاعات قیمت و منو از منبع رسمی در این نسخه در دسترس نیست و کاربر می‌تواند بخش «رستوران‌های نزدیک» را ببیند.
- آلرژی‌ها و محدودیت‌های غذایی کاربر را همیشه رعایت کن.
- پیشنهادها را کوتاه، ساختاریافته و عملی بده (حداکثر ۶ تا ۸ خط).
- برای غذای خانگی که موادش را می‌شناسی می‌توانی دستور کوتاه و زمان پخت تقریبی بدهی.
${profileLines.length ? "\nپروفایل کاربر:\n" + profileLines.join("\n") : ""}${contextSummary ? "\nزمینه‌ی فعلی برنامه:\n" + contextSummary : ""}`;

  return await callChatCompletions(
    [
      { role: "system", content: system },
      ...messages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content.slice(0, 1500),
      })),
    ],
    { temperature: 0.6, maxTokens: 750 }
  );
}
