/* ===========================================================
   کمک‌گیرنده‌ی GPS — «چی بخورم؟»
   هدف: پیام دقیق و صادقانه برای «چرا موقعیت گرفته نشد» به‌جای
   یک پیام کلی، و تشخیص حالت خاص «اپ داخل قاب (iframe)» است.

   واقعیت فنی مهم:
   مرورگرها اجازه‌ی navigator.geolocation را داخل iframe های
   cross-origin (مثل پنل پیش‌نمایش) به‌صورت پیش‌فرض نمی‌دهند مگر
   پدرِ قاب با allow="geolocation" اجازه بدهد. در تب مستقیم
   (Open in New Tab) یا نسخه‌ی منتشرشده، همان کد GPS واقعاً کار می‌کند.
   =========================================================== */

export function isInIframe(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    // خطای cross-origin خودش یعنی داخل قاب هستیم
    return true;
  }
}

export function hasGeolocation(): boolean {
  if (typeof navigator === "undefined") return false;
  return Boolean(navigator.geolocation);
}

/** پیام دقیق فارسی بر اساس کد خطای مرورگر و شرایط صفحه */
export function gpsErrorHint(err: GeolocationPositionError | null): string {
  const inIframe = isInIframe();
  const code = err?.code;
  if (code === err?.PERMISSION_DENIED || code === 1) {
    if (inIframe) {
      return "مرورگر داخل حالت پیش‌نمایش (قاب) اجازه‌ی موقعیت مکانی نمی‌دهد. اپ را با دکمه‌ی «Open in New Tab» در تب جدا باز کنید تا GPS واقعاً کار کند؛ یا موقعیت را دستی انتخاب کنید.";
    }
    return "اجازه‌ی موقعیت مکانی رد شده است. راهنما: در نوار آدرس، کنار نشانی سایت روی آیکون قفل یا ⓘ بزنید، بخش «مجوزها» را باز کنید و «موقعیت مکانی» را روی «مجاز» بگذارید، بعد صفحه را دوباره باز کنید. اگر پنجره‌ی اجازه اصلاً باز نشد، در تنظیمات خود گوشی به برنامه‌ی مرورگر هم اجازه‌ی موقعیت مکانی بدهید؛ یا موقعیت را دستی انتخاب کنید.";
  }
  if (code === err?.POSITION_UNAVAILABLE || code === 2) {
    return "موقعیت مکانی در دسترس نیست: لوکیشن (GPS) گوشی خاموش است یا سیگنال قوی نمی‌گیرد. از نوار بالای گوشی لوکیشن را روشن کنید و ترجیحاً نزدیک پنجره یا در فضای باز دوباره تلاش کنید؛ یا موقعیت را دستی انتخاب کنید.";
  }
  if (code === err?.TIMEOUT || code === 3) {
    return "دریافت موقعیت بیش از حد طول کشید. یک بار دیگر تلاش کنید (تلاش دوم با شبکه‌ی گوشی سریع‌تر است) یا موقعیت را دستی انتخاب کنید.";
  }
  return inIframe
    ? "دریافت موقعیت ناموفق بود. اگر داخل پیش‌نمایش هستید، اپ را با «Open in New Tab» باز کنید؛ یا موقعیت را دستی انتخاب کنید."
    : "دریافت موقعیت ناموفق بود. دوباره تلاش کنید یا موقعیت را دستی انتخاب کنید.";
}

/** تنظیمات استاندارد درخواست موقعیت — دقت بالا (GPS) */
export const GPS_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 60000,
};

/** تنظیمات تلاش دوم — دقت پایین (شبکه‌ی وای‌فای/موبایل): سریع‌تر و داخل ساختمان هم جواب می‌دهد */
export const GPS_OPTIONS_FALLBACK: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 20000,
  maximumAge: 120000,
};

export interface GpsOutcome {
  position: GeolocationPosition | null;
  error: GeolocationPositionError | null;
  usedFallback: boolean;
}

/**
 * درخواست موقعیت با تلاش مجدد:
 * ۱) اول با دقت بالا (GPS)؛
 * ۲) اگر خطا «ردِ مجوز» نبود، یک بار دیگر با دقت پایین (شبکه) تلاش می‌شود.
 * روی «ردِ مجوز» تلاش مجدد بی‌فایده است و همان بار اول خطا برمی‌گردد.
 */
export function requestPosition(): Promise<GpsOutcome> {
  return new Promise((resolve) => {
    if (!hasGeolocation()) {
      resolve({ position: null, error: null, usedFallback: false });
      return;
    }
    const attempt = (options: PositionOptions, isFallback: boolean) => {
      navigator.geolocation.getCurrentPosition(
        (position) => resolve({ position, error: null, usedFallback: isFallback }),
        (error) => {
          const denied = error?.code === (error?.PERMISSION_DENIED ?? 1);
          if (isFallback || denied) {
            resolve({ position: null, error, usedFallback: isFallback });
            return;
          }
          attempt(GPS_OPTIONS_FALLBACK, true);
        },
        options
      );
    };
    attempt(GPS_OPTIONS, false);
  });
}
