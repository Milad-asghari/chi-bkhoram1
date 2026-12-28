"use client";

import { useEffect } from "react";

/**
 * ثبت Service Worker — نصب‌پذیری مطمئن PWA و کار آفلاین.
 * فقط روی HTTPS (یا localhost) ثبت می‌شود؛ در محیط‌های دیگر بی‌صدا رد می‌شود.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    if (window.location.protocol !== "https:" && window.location.hostname !== "localhost") return;

    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* بی‌صدا: نصب و آفلاین اختیاری است، بقیه‌ی برنامه بدون آن هم کار می‌کند */
      });
    };

    if (document.readyState === "complete") {
      register();
      return;
    }
    window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
