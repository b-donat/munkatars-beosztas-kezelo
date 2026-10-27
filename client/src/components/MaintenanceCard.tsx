import type { MaintenanceTask } from "../types/maintenance";

import StatusBadge from "./StatusBadge";

interface MaintenanceCardProps {
  task: MaintenanceTask;
  onOpendetails: (id: number) => void;
  onComplete: (id: number) => void;
}

function formatDateTime(value: string): string {
  return new Date(value).toLocaleDateString("hu-HU", {
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MaintenanceCard({
  task,
  onOpenDetails,
  onComplete,
}: MaintenanceCardProps) {
  const canComplete = task.status === "ASSIGNED" || task.status === "REWORK";

  const maintenanceWorkerName = task.maintenanceWorker
    ? `${task.maintenanceWorker.lastName} ${task.maintenanceWorker.firstName}`
    : "-";

  const locationName = [
    task.location.area.name,
    task.location.name,
    task.location.roomNumber ? `${task.location.roomNumber}. szoba` : null,
  ]
    .filter(Boolean)
    .join(" - ");

  return (
    <article className="card shadow-sm overflow-hidden">
      <div className="card-body p-3">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
          <div className="min-w-0">
            <div className="small text-body-secondary">#{task.id}</div>

            <h2 className="h5 fw-bold text-break mb-0">{task.title}</h2>
          </div>

          <StatusBadge status={task.status} />
        </div>

        <div className="d-fley flex-wrap gap-2 mb-3">
          <span className="badge bg-body-secondary text-body-emphasis">
            <i className="bi bi-flag-me-1" aria-hidden="true"></i>
            Prioritás: {task.priority ?? "-"}
          </span>

          {task.dueAt && (
            <span className="badge bg-body-secondary text-body-emphasis">
              <i className="bi bi-calendar-event me-1" aria-hidden="true" />
              {formatDateTime(task.dueAt)}
            </span>
          )}
        </div>
        <div className="mb-3">
          <div className="small-text-body-secondary">Helyszín</div>
          <div className="fw-semibold text-break">{locationName}</div>
        </div>

        <div className="mb-3">
          <div className="small text-body-secondary">Karbantartó</div>
          <div className="fw-semibold text-break">{maintenanceWorkerName}</div>
        </div>

        <p className="small text-bofy-secondary text-break mb-3">
          {task.description}
        </p>

        <div className="row g-2">
          <div className={canComplete ? "col-12 col-sm-6" : "col-12"}>
            <button
              type="button"
              className="btn btn-outline-primary w-100"
              onClick={() => onOpenDetails(task.id)}
              aria-haspopup="dialog"
            >
              <i className="bi bi-info-circle me-2" aria-hidden="true"></i>
              Részletek
            </button>
          </div>

          {canComplete && (
            <div className="col-12 col-sm-6">
              <button
                type="button"
                className="btn btn-primary w-100"
                onClick={() => onComplete(task.id)}
              >
                <i className="bi bi-check-circle me-2" aria-hidden="true"></i>
                Készre jelentés
              </button>
            </div>
          )}
        </div>
        <div className="fw-semibold">
          {task.location.area.name} - {task.location.name}
        </div>
      </div>
    </article>
  );
}
