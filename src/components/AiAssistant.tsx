import { useEffect, useRef, useState } from "react";
import { RotateCcw, Send, Sparkles, Trash2, X } from "lucide-react";
import type { Profile } from "@/lib/types";
import { Spinner } from "./ui";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  profile: Profile;
  aiEnabled: boolean;
  aiLabel?: string;
  aiModel?: string;
  contextSummary: string;
}

const QUICK_PROMPTS = [
  "با تخم‌مرغ و سیب‌زمینی چی درست کنم؟",
  "امشب یه شام سبک و زیر ۲۰ دقیقه پیشنهاد بده",
  "یه ناهار سالم و پروتئین‌دار با مرغ بگو",
  "برای دورهمی ۴ نفره چی درست کنم که همه دوست داشته باشن؟",
];

export function AiAssistant({
  open,
  onClose,
  profile,
  aiEnabled,
  aiLabel = "GapGPT",
  aiModel = "",
  contextSummary,
}: Props) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy, notice]);

  useEffect(() => {
    if (open && aiEnabled) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(id);
    }
  }, [open, aiEnabled]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  async function sendText(rawText: string, reuseHistory?: Msg[]) {
    const text = rawText.trim();
    if (!text || busy) return;
    const base = reuseHistory ?? messages;
    const next: Msg[] = [...base, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setBusy(true);
    setNotice("");
    setLastFailedText(null);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.slice(-10),
          profile: {
            allergies: profile.allergies,
            dietRestrictions: profile.dietRestrictions,
            favoriteFoods: profile.favoriteFoods,
            dislikedFoods: profile.dislikedFoods,
            goal: profile.goal,
            budget: profile.budget,
            locationLabel: profile.location?.label,
          },
          contextSummary,
        }),
      });
      const j = (await res.json()) as {
        ok?: boolean;
        reply?: string | null;
        message?: string;
        error?: string;
      };
      if (j.ok && j.reply) {
        setMessages((m) => [...m, { role: "assistant", content: j.reply! }]);
      } else {
        setNotice(j.message || j.error || "پاسخی دریافت نشد؛ لطفاً دوباره تلاش کنید.");
        setLastFailedText(text);
      }
    } catch {
      setNotice("ارتباط با سرور برقرار نشد.");
      setLastFailedText(text);
    } finally {
      setBusy(false);
    }
  }

  function handleRetry() {
    if (!lastFailedText || busy) return;
    const trimmed = messages.slice(0, -1);
    setMessages(trimmed);
    void sendText(lastFailedText, trimmed);
  }

  function handleClear() {
    if (busy) return;
    setMessages([]);
    setNotice("");
    setLastFailedText(null);
  }

  if (!open) return null;

  return (
    <div
      className="ai-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="دستیار هوشمند چی بخورم؟"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ai-drawer-body">
        <div className="ai-head">
          <div className="ai-head-title">
            <Sparkles size={18} strokeWidth={2} className="ai-head-icon" aria-hidden="true" />
            <div>
              <h3>دستیار هوشمند چی بخورم؟</h3>
              <p className="ai-head-sub">
                {aiEnabled
                  ? `متصل به ${aiLabel}${aiModel ? ` · ${aiModel}` : ""}`
                  : "در انتظار تنظیم GAPGPT_API_KEY روی سرور"}
              </p>
            </div>
          </div>
          <div className="ai-head-actions">
            {messages.length > 0 && (
              <button
                type="button"
                className="icon-btn"
                onClick={handleClear}
                aria-label="پاک کردن گفت‌وگو"
                title="پاک کردن گفت‌وگو"
                disabled={busy}
              >
                <Trash2 size={16} />
              </button>
            )}
            <button type="button" className="icon-btn" onClick={onClose} aria-label="بستن">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="ai-msgs">
          {messages.length === 0 && (
            <div className="ai-empty">
              <p className="empty-state" style={{ margin: 0 }}>
                هرچی در یخچال داری یا هوس کردی بنویس؛ دستیار با توجه به پروفایل و محدودیت‌های
                غذایی شما پیشنهاد کوتاه و عملی می‌دهد.
              </p>
              <div className="ai-suggestions">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="ai-suggestion-btn"
                    disabled={!aiEnabled || busy}
                    onClick={() => void sendText(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`ai-msg ${m.role}`}>
              {m.content}
            </div>
          ))}

          {busy && <Spinner text="دستیار در حال نوشتن…" />}

          {notice && (
            <div className="error-banner ai-error-row" role="alert">
              <span>{notice}</span>
              {lastFailedText && aiEnabled && (
                <button type="button" className="ai-retry-btn" onClick={handleRetry}>
                  <RotateCcw size={13} aria-hidden="true" />
                  تلاش مجدد
                </button>
              )}
            </div>
          )}

          <div ref={endRef} />
        </div>

        <form
          className="ai-input-row"
          onSubmit={(e) => {
            e.preventDefault();
            void sendText(input);
          }}
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              aiEnabled
                ? "سوال یا مواد یخچالت را بنویس…"
                : "ابتدا GAPGPT_API_KEY را در سرور یا Vercel تنظیم کنید"
            }
            disabled={!aiEnabled || busy}
          />
          <button
            type="submit"
            className="btn-primary ai-send-btn"
            disabled={!aiEnabled || busy || !input.trim()}
            aria-label="ارسال پیام"
          >
            <Send size={15} aria-hidden="true" />
            ارسال
          </button>
        </form>

        {!aiEnabled && (
          <p className="ai-note">
            برای فعال‌شدن چت‌بات هوش مصنوعی، متغیر محیطی <b>GAPGPT_API_KEY</b> (و در صورت نیاز{" "}
            <b>GAPGPT_BASE_URL</b> و <b>GAPGPT_MODEL</b>) را در تنظیمات سرور یا پنل Vercel
            قرار دهید. کلید هرگز در مرورگر کاربر نمایش داده نمی‌شود.
          </p>
        )}
      </div>
    </div>
  );
}
