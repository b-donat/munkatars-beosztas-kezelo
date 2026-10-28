import type { MaintenanceTask } from "../types/maintenance";

import StatusBadge from "./StatusBadge";
import { formatDateTime } from "../utils/dateFormat";

interface MaintenanceCardProps {
  task: MaintenanceTask;
  onOpenDetails: (id: number) => void;
  onComplete: (id: number) => void;
}

export default function MaintenanceCard({
  task,
  onOpenDetails,
  onComplete,
}: MaintenanceCardProps) {
  const canComplete = task.status === "ASSIGNED" || task.status === "REWORK";

  const priorityClass =
    task.priority !== null && task.priority >= 6
      ? "bg-danger-subtle text-danger-emphasis"
      : task.priority !== null && task.priority >= 4
        ? "bg-warning-subtle text-warning-emphasis"
        : "bg-body-secondary text-body-emphasis";

  const locationName = [
    task.location.area.name,
    task.location.name,
    task.location.roomNumber ? `${task.location.roomNumber}. szoba` : null,
  ]
    .filter(Boolean)
    .join(" - ");

  return (
    <article className="card shadow-sm overflow-hidden h-100 w-100">
      <div className="card-body p-3 d-flex flex-column">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
          <div className="min-w-0">
            <div className="small text-body-secondary">#{task.id}</div>

            <h2 className="h5 fw-bold text-break mb-0">{task.title}</h2>
          </div>
          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            {task.status === "REWORK" && (
              <StatusBadge status={task.status} variant="maintenance" />
            )}

            <button
              type="button"
              className="btn btn-light border d-inline-flex align-items-center justify-content-center p-0 details-icon-button"
              onClick={() => onOpenDetails(task.id)}
              aria-label={`A(z) #${task.id} karbantartási feladat részleteinek megnyitása`}
              aria-haspopup="dialog"
              title="Részletek"
            >
              <i
                className="bi bi-info-circle fs-5 text-primary"
                aria-hidden="true"
              ></i>
            </button>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2 mb-2">
          <span className={`badge ${priorityClass}`}>
            <i className="bi bi-flag me-1" aria-hidden="true"></i>
            Prioritás: {task.priority ?? "-"}
          </span>

          {task.dueAt && (
            <span className="badge bg-body-secondary text-body-emphasis">
              <i className="bi bi-calendar-event me-1" aria-hidden="true" />
              {formatDateTime(task.dueAt)}
            </span>
          )}
        </div>
        <div className="mb-2">
          <div className="small text-body-secondary">Helyszín</div>
          <div className="fw-semibold text-break">{locationName}</div>
        </div>
        <p className="small text-body-secondary text-break mb-2 text-truncate">
          {task.description}
        </p>

        {canComplete && (
          <div className="row justify-content-end mt-auto pt-3">
            <div className="col-12 col-sm-auto">
              <button
                type="button"
                className="btn btn-primary w-100 px-sm-4"
                onClick={() => onComplete(task.id)}
              >
                <i className="bi bi-check-circle me-2" aria-hidden="true"></i>
                Teljesítés
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
