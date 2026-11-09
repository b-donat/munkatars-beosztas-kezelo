import type { AppStatus } from "../types/status";

interface StatusBadgeProps {
  status: AppStatus;
  fixedWidth?: boolean;
  variant?: "default" | "driver" | "maintenance";
}

const statusConfig: Record<
  AppStatus,
  {
    label: string;
    mobileLabel?: string;
    className: string;
    icon: string;
  }
> = {
  PENDING: {
    label: "Takarítandó",
    className: "bg-primary-subtle text-primary-emphasis",
    icon: "bi-clock",
  },
  PLANNED: {
    label: "Tervezett",
    className:
      "bg-warning-subtle text-warning-emphasis border border-warning-subtle",
    icon: "bi-calendar-event",
  },
  INCOMING: {
    label: "Beérkezett",
    className: "bg-info-subtle text-info-emphasis",
    icon: "bi-inbox",
  },
  ASSIGNED: {
    label: "Kiosztva",
    className: "bg-transparent text-primary border border-primary",
    icon: "bi-person-check",
  },
  COMPLETED: {
    label: "Teljesítve",
    className: "bg-secondary-subtle text-secondary-emphasis",
    icon: "bi-check-circle",
  },
  APPROVED: {
    label: "Elfogadva",
    className: "bg-success-subtle text-success-emphasis",
    icon: "bi-patch-check",
  },
  RECLEAN: {
    label: "Újratakarítandó",
    mobileLabel: "Újra",
    className: "bg-warning text-warning-emphasis",
    icon: "bi-arrow-counterclockwise",
  },
  REWORK: {
    label: "Javítandó",
    className:
      "bg-warning-subtle text-warning-emphasis border border-warning-subtle",
    icon: "bi-tools",
  },
  CANCELLED: {
    label: "Törölve",
    className:
      "bg-danger-subtle text-danger-emphasis border border-danger-subtle",
    icon: "bi-x-circle",
  },
  DELETED: {
    label: "Törölve",
    className:
      "bg-danger-subtle text-danger-emphasis border border-danger-subtle",
    icon: "bi-trash3",
  },
};

export default function StatusBadge({
  status,
  fixedWidth = false,
  variant = "default",
}: StatusBadgeProps) {
  const conf = statusConfig[status];

  const className = [
    "badge",
    "rounded-1",
    "d-inline-flex",
    "align-items-center",
    "justify-content-center",
    "text-nowrap",
    variant === "maintenance" ? "gap-1" : "gap-2",
    "px-2",
    variant === "driver"
      ? "status-badge-driver"
      : variant === "maintenance"
        ? "status-badge-maintenance"
        : "py-1",
    fixedWidth ? "status-badge-fixed" : "",
    conf.className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={className} aria-label={conf.label} title={conf.label}>
      <i className={`bi ${conf.icon}`} aria-hidden="true" />

      {conf.mobileLabel ? (
        <>
          <span className="d-inline d-sm-none">{conf.mobileLabel}</span>

          <span className="d-none d-sm-inline">{conf.label}</span>
        </>
      ) : (
        conf.label
      )}
    </span>
  );
}
