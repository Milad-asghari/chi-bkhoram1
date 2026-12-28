# چی بخورم؟ | دستیار هوشمند انتخاب غذا

بر اساس مواد یخچال، بودجه، وقت، وعده‌ی غذایی، آب‌وهوا و سلیقه‌ی شما پیشنهاد غذا می‌دهد، رستوران‌های واقعی نزدیک شما را از OpenStreetMap پیدا می‌کند و دارای **چت‌بات هوشمند متصل به GapGPT API** است.

## قابلیت‌ها

- **چت‌بات هوشمند GapGPT**: گفت‌وگوی فارسی با رعایت آلرژی‌ها و محدودیت‌های غذایی کاربر، پیشنهادهای آماده و تلاش مجدد در صورت خطای شبکه.
- **تجزیه‌ی هوشمند درخواست و ایده‌های یخچال**: پشتیبانی از `/api/ai/chat`، `/api/ai/parse-condition`، `/api/ai/fridge-ideas` و `/api/ai/recognize-fridge` با fallback محلی در صورت نبود کلید API.
- **رستوران‌های واقعی از OpenStreetMap** و **آب‌وهوای زنده از Open-Meteo**.
- **بدون قیمت ساختگی**: تنها در صورت اتصال API رسمی، قیمت نمایش داده می‌شود.

## متغیرهای محیطی (فقط سمت سرور)

فایل `.env.example` را به `.env` کپی کنید (یا در **Vercel → Project Settings → Environment Variables** اضافه کنید):

```env
GAPGPT_API_KEY=your_gapgpt_api_key
GAPGPT_BASE_URL=https://api.gapgpt.ir/v1
GAPGPT_MODEL=gpt-4o-mini
GAPGPT_VISION_MODEL=gpt-4o-mini
```

> کلید API هرگز در کد سمت مرورگر قرار نمی‌گیرد و تمامی درخواست‌های هوش مصنوعی از مسیر `/api/ai/*` عبور می‌کنند.

## اجرای محلی

نیازمندی‌ها: Node.js `>= 22.0.0` و npm `>= 10.9.0`.

```bash
npm install
npm run dev
```

## استقرار روی Vercel

1. پروژه را به مخزن GitHub خود Push کنید.
2. در پنل Vercel گزینه **Add New → Project** را بزنید و مخزن را انتخاب کنید.
3. فایل `vercel.json` به‌صورت خودکار تنظیمات بیلد Vite (`dist`) و توابع سرورلس (`/api/index.ts`) را اعمال می‌کند.
4. در بخش **Environment Variables** مقدار `GAPGPT_API_KEY` (و در صورت نیاز `GAPGPT_BASE_URL` و `GAPGPT_MODEL`) را اضافه کنید و **Deploy** را بزنید.
