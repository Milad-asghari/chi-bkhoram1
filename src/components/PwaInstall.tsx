"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * نصب برنامه روی گوشی مثل یک اپ واقعی (PWA).
 * اگر مرورگر رویداد نصب بدهد دکمه‌ی مستقیم می‌گذاریم؛
 * وگرنه راهنمای صادقانه‌ی دستی نشان می‌دهیم.
 */
export function PwaInstall() {
  const [evt, setEvt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [swReady, setSwReady] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) {
      setInstalled(true);
      return;
    }
    const ua = window.navigator.userAgent;
    setIsIos(/iPad|iPhone|iPod/.test(ua));

    // آیا Service Worker (حالت آفلاین) فعال است؟
    navigator.serviceWorker
      ?.getRegistration()
      .then((r) => r && setSwReady(true))
      .catch(() => undefined);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) {
    return (
      <div className="pwa-card done">
        <strong>✅ برنامه روی گوشی شما نصب است</strong>
        <span>همین‌جا مثل یک اپ معمولی باز می‌شود.</span>
      </div>
    );
  }

  return (
    <div className="pwa-card">
      <strong>📲 نصب روی گوشی (مثل یک اپ)</strong>
      {evt ? (
        <>
          <span>با یک ضربه، «چی بخورم؟» را روی صفحه‌ی گوشی نصب کنید؛ بدون فروشگاه اپ.</span>
          <button
            type="button"
            className="btn-primary"
            onClick={async () => {
              try {
                await evt.prompt();
                const c = await evt.userChoice;
                if (c.outcome === "accepted") setInstalled(true);
              } catch {
                /* کاربر لغو کرد */
              }
              setEvt(null);
            }}
          >
            نصب برنامه
          </button>
        </>
      ) : isIos ? (
        <span>
          در Safari دکمه‌ی <b>Share ⬆️</b> را بزنید و گزینه‌ی <b>Add to Home Screen</b> را انتخاب کنید.
          {swReady && " حالت آفلاین هم فعال است."}
        </span>
      ) : (
        <span>
          در منوی مرورگر (⋮) گزینه‌ی <b>Install app</b> یا <b>Add to Home screen</b> را بزنید.
          {swReady && " حالت آفلاین هم فعال است."}
        </span>
      )}
    </div>
  );
}
