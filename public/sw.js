/* ===========================================================
   Service Worker — «چی بخورم؟»
   نصب‌پذیری مطمئن + کار آفلاین:
   ۱) شِل برنامه («/») و فایل‌های ثابت کش می‌شوند؛ آفلاین هم
      برنامه باز می‌شود (داده‌ها در localStorage کاربر ماند).
   ۲) پاسخ‌های GET خودِ برنامه (رستوران‌ها، آب‌وهوا، ...) کش
      می‌شوند تا آخرین نتیجه‌ها آفلاین هم دیده شود.
   ۳) درخواست‌های POST (دستیار هوشمند و ...) فقط شبکه؛ آفلاین
      پیام خطای دوستانه نمایش داده می‌شود.
   ۴) درخواست‌های دامنه‌های دیگر (OpenStreetMap و ...) بدون
      تغییر رد می‌شوند.
   =========================================================== */

const VERSION = "v1.4";
const CACHE = `chibekhoram-${VERSION}`;

const PRECACHE = [
  "/",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(PRECACHE))
      .catch(() => undefined) // اگر یکی از فایل‌ها نبود، نصب را خراب نکن
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return; // POST و غیره: فقط شبکه

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // درخواست‌های خارجی

  // ناوبری صفحه: اول شبکه و به‌روزرسانی کش، آفلاین از کش
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put("/", copy));
          return res;
        })
        .catch(() => caches.match("/").then((r) => r || caches.match(req)))
    );
    return;
  }

  // فایل‌های ثابت (هش‌دار نکست، آیکون‌ها، فونت‌ها): اول کش
  const isStatic =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/fonts/") ||
    /\.(css|js|mjs|woff2?|png|svg|jpg|jpeg|webp|ico|webmanifest)$/.test(url.pathname);

  if (isStatic) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  // APIهای GET خود برنامه: اول شبکه؛ آفلاین آخرین پاسخ موفق
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || Response.error()))
    );
    return;
  }
});
