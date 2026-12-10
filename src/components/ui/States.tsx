import type { ReactNode } from "react";

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center gap-3 py-5 text-center">
      <div
        className="spinner-border"
        style={{ color: "var(--green)" }}
        role="status"
        aria-hidden="true"
      />
      <p className="mb-0 small" style={{ color: "var(--muted)" }}>
        {label}
      </p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  action,
}: {
  message: string;
  onRetry?: () => void;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state" role="alert">
      <i className="bi bi-exclamation-octagon" aria-hidden="true" />
      <p className="mb-3">{message}</p>
      {action ||
        (onRetry ? (
          <button
            type="button"
            className="btn btn-light btn-sm"
            onClick={onRetry}
          >
            Try again
          </button>
        ) : null)}
    </div>
  );
}

export function EmptyState({
  icon = "bi bi-inbox",
  title,
  description,
  action,
}: {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <i className={icon} aria-hidden="true" />
      <p className="fw-semibold mb-1" style={{ color: "var(--ink)" }}>
        {title}
      </p>
      {description ? <p className="small mb-3">{description}</p> : null}
      {action}
    </div>
  );
}
