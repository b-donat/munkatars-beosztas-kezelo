interface EmptyStateProps {
  message: string;
  icon?: string;
  className?: string;
}

export default function EmptyState({
  message,
  icon = "bi-search",
  className = "",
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
    </div>
  );
}
