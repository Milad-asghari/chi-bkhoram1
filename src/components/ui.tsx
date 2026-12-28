"use client";

/* اجزای مشترک رابط کاربری */

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return <div className="toast">{message}</div>;
}

export function Spinner({ text = "در حال بارگذاری…" }: { text?: string }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <div className="spinner" />
      <span className="spinner-text">{text}</span>
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return <p className="empty-state">{text}</p>;
}

export function ErrorBanner({
  message,
  onRetry,
  retryText = "تلاش دوباره",
}: {
  message: string;
  onRetry?: () => void;
  retryText?: string;
}) {
  return (
    <div className="error-banner" role="alert">
      {message}
      {onRetry && (
        <div>
          <button type="button" className="btn-ghost btn-small" onClick={onRetry}>
            ⟳ {retryText}
          </button>
        </div>
      )}
    </div>
  );
}

export function Skeletons({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton" />
      ))}
    </>
  );
}

export function Chip({
  selected,
  onClick,
  children,
  className = "",
}: {
  selected?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`chip ${selected ? "selected" : ""} ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
