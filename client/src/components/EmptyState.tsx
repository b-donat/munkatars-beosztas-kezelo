import type { ReactNode } from "react";

interface EmptyStateProps {
  message: string;
  icon?: string;
  className?: string;
  action?: ReactNode;
}

export default function EmptyState({
  message,
  icon = "bi-search",
  className = "",
  action,
}: EmptyStateProps) {
  return (
    <div
      className={`text-center text-secondary py-5 ${className}`}
      role="status"
    >
      <i
        className={`bi ${icon} d-block mb-3 empty-state-icon`}
        aria-hidden="true"
      />

      <div className="fs-5">{message}</div>

      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
