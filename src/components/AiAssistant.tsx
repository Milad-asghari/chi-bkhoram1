import { Fragment, useEffect, useRef, useState } from "react";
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
  contextSummary: string;
}

const QUICK_PROMPTS = [
  "با تخم‌مرغ و سیب‌زمینی چی درست کنم؟",
  "امشب یه شام سبک و زیر ۲۰ دقیقه پیشنهاد بده",
  "یه ناهار سالم و پروتئین‌دار با مرغ بگو",
  "برای دورهمی ۴ نفره چی درست کنم که همه دوست داشته باشن؟",
];

function renderInlineBold(text: string, keyPrefix: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={`${keyPrefix}-${idx}`}>{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={`${keyPrefix}-${idx}`}>{part}</Fragment>;
  });
}

function renderFormattedText(content: string) {
  const lines = content.split("\n");
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return <br key={idx} />;
    const isBullet = /^[-•*]\s+/.test(trimmed);
    const body = isBullet ? trimmed.replace(/^[-•*]\s+/, "") : line;
    return (
      <div key={idx} className={isBullet ? "ai-msg-bullet" : "ai-msg-line"}>
        {isBullet && <span aria-hidden="true">• </span>}
        {renderInlineBold(body, String(idx))}
      </div>
    );
  });
}

export function AiAssistant({ open, onClose, profile, contextSummary }: Props) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [notice, setNotice] = useState("");
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy, streamingText, notice]);

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  function buildPayload(history: Msg[]) {
    return JSON.stringify({
      messages: history.slice(-8),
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
    });
  }

  async function tryStreamChat(history: Msg[]): Promise<{ ok: boolean; reply?: string; error?: string }> {
    const res = await fetch("/api/ai/chat/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: buildPayload(history),
    });

    if (!res.ok || !res.body) {
      return { ok: false };
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let accumulated = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const chunks = buffer.split("\n\n");
      buffer = chunks.pop() ?? "";

      for (const chunk of chunks) {
        const line = chunk
          .split("\n")
          .find((l) => l.startsWith("data:"));
        if (!line) continue;
        const raw = line.slice(5).trim();
        if (!raw) continue;
        try {
          const evt = JSON.parse(raw) as {
            type?: string;
            text?: string;
            reply?: string;
            error?: string;
          };
          if (evt.type === "delta" && evt.text) {
            accumulated += evt.text;
            setStreamingText(accumulated);
          } else if (evt.type === "done" && evt.reply) {
            return { ok: true, reply: evt.reply };
          } else if (evt.type === "error") {
            return { ok: false, error: evt.error };
          }
        } catch {
          // Ignore malformed chunk and continue reading.
        }
      }
    }

    if (accumulated.trim()) {
      return { ok: true, reply: accumulated.trim() };
    }
    return { ok: false };
  }

  async function tryJsonChat(history: Msg[]): Promise<{ ok: boolean; reply?: string; error?: string }> {
    const res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: buildPayload(history),
    });
    const j = (await res.json()) as {
      ok?: boolean;
      reply?: string | null;
      message?: string;
      error?: string;
    };
    if (j.ok && j.reply) {
      return { ok: true, reply: j.reply };
    }
    return { ok: false, error: j.error || j.message };
  }

  async function sendText(rawText: string, reuseHistory?: Msg[]) {
    const text = rawText.trim();
    if (!text || busy) return;
    const base = reuseHistory ?? messages;
    const next: Msg[] = [...base, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setBusy(true);
    setStreamingText("");
    setNotice("");
    setLastFailedText(null);

    try {
      // Attempt 1: SSE streaming for fastest perceived response.
      let result: { ok: boolean; reply?: string; error?: string };
      try {
        result = await tryStreamChat(next);
      } catch {
        result = { ok: false };
      }

      // Attempt 2: Automatic fallback to standard JSON endpoint if stream produced no answer.
      if (!result.ok && !/کلید API|billing|سقف درخواست/i.test(result.error || "")) {
        setStreamingText("");
        result = await tryJsonChat(next);
      }

      if (result.ok && result.reply) {
        setStreamingText("");
        setMessages((m) => [...m, { role: "assistant", content: result.reply! }]);
      } else {
        setStreamingText("");
        setNotice(result.error || "پاسخی دریافت نشد؛ لطفاً دوباره تلاش کنید.");
        setLastFailedText(text);
      }
    } catch {
      setStreamingText("");
      setNotice("ارتباط با سرور برقرار نشد؛ لطفاً دوباره تلاش کنید.");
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
    setStreamingText("");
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
              <p className="ai-head-sub">پیشنهاد غذا بر اساس سلیقه و محدودیت‌های شما</p>
            </div>
          </div>
          <div className="ai-head-actions">
            {messages.length > 0 && (
              <button
                type="button"
                className="icon-btn ai-icon-btn"
                onClick={handleClear}
                aria-label="پاک کردن گفت‌وگو"
                title="پاک کردن گفت‌وگو"
                disabled={busy}
              >
                <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              className="icon-btn ai-icon-btn"
              onClick={onClose}
              aria-label="بستن"
            >
              <X size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="ai-msgs">
          {messages.length === 0 && (
            <div className="ai-empty">
              <p className="empty-state" style={{ margin: 0 }}>
                هرچی در یخچال داری یا هوس کردی بنویس؛ بر اساس پروفایل و محدودیت‌های غذایی شما
                پیشنهاد کوتاه و عملی می‌دهد.
              </p>
              <div className="ai-suggestions">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="ai-suggestion-btn"
                    disabled={busy}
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
              {m.role === "assistant" ? renderFormattedText(m.content) : m.content}
            </div>
          ))}

          {streamingText && (
            <div className="ai-msg assistant">
              {renderFormattedText(streamingText)}
              <span className="ai-stream-cursor" aria-hidden="true" />
            </div>
          )}

          {busy && !streamingText && <Spinner text="دستیار در حال نوشتن…" />}

          {notice && (
            <div className="error-banner ai-error-row" role="alert">
              <span>{notice}</span>
              {lastFailedText && (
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
            placeholder="سوال یا مواد یخچالت را بنویس…"
            disabled={busy}
          />
          <button
            type="submit"
            className="btn-primary ai-send-btn"
            disabled={busy || !input.trim()}
            aria-label="ارسال پیام"
          >
            <Send size={15} aria-hidden="true" />
            ارسال
          </button>
        </form>
      </div>
    </div>
  );
}
