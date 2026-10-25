import type { AppStatus } from "../types/status";

interface StatusBadgeProps {
  status: AppStatus;
  fixedWidth?: boolean;
}

const statusConfig: Record<
  AppStatus,
  {
    label: string;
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
      "bs-success-subtle text-success-emphasis border border-success-subtle",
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
    className: "bg-warning text-warning-emphasis",
    icon: "bi-arrow-counterclockwise",
  },

  REWORK: {
    label: "Javítandó",
    className: "bg-warning text-warning-emphasis",
    icon: "bi-tools",
  },
  CANCELLED: {
    label: "Törölve",
    className:
      "bg-danger-subtle text-danger-emphasis border border-danger-subtle",
    icon: "bi-x-circle",
  },
};

export default function StatusBadge({
  status,
  fixedWidth = false,
}: StatusBadgeProps) {
  const conf = statusConfig[status];
  return (
    <span
      className={`status-badge badge rounded-1 d-inline-flex align-items-center justify-content-center py-1 px-2 gap-1 ${conf.className} ${fixedWidth ? "status-badge-fixed" : ""}`}
    >
      <i className={`bi ${conf.icon}`} aria-hidden="true"></i>
      {conf.label}
    </span>
  );
}
