import type { MaintenanceTask } from "../types/maintenance";
import { formatDateTime } from "../utils/dateFormat";
import { useState } from "react";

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
  const [currentTime] = useState(() => Date.now());
  const canComplete = task.status === "ASSIGNED" || task.status === "REWORK";

  const overdue =
    task.dueAt !== null &&
    new Date(task.dueAt).getTime() < currentTime &&
    task.status !== "CANCELLED" &&
    task.status !== "COMPLETED" &&
    task.status !== "APPROVED";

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

            <div className="text-body-secondary text-break small">
              <i className="bi bi-geo-alt me-1" aria-hidden="true"></i>
              {locationName}
            </div>
          </div>
          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            {task.status === "REWORK" && (
              <span
                className="status-badge-maintenance d-inline-flex align-items-center justify-content-center"
                aria-label="Javítandó"
                title="Javítandó"
              >
                <i className="bi bi-tools" aria-hidden="true"></i>
              </span>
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
          {task.priority !== null && (
            <span className={`badge ${priorityClass}`}>
              <i
                className="bi bi-exclamation-diamond fw-bold me-1"
                aria-hidden="true"
              ></i>
              Prioritás: {task.priority ?? "-"}
            </span>
          )}
          {task.dueAt && (
            <span
              className={`badge ${overdue ? "bg-danger-subtle text-danger-emphasis" : "bg-body-secondary fw-normal text-body-emphasis"}`}
            >
              {overdue && <i className="bi bi-exclamation-square-fill me-1" />}
              {formatDateTime(task.dueAt)}
            </span>
          )}
        </div>

        <p className="small text-body-secondary text-break mb-2 limit-description-length">
          {task.description}
        </p>

        {canComplete && (
          <div className="row justify-content-end mt-auto">
            <div className="col-12 col-sm-auto">
              <button
                type="button"
                className="btn btn-primary w-100 px-sm-4"
                onClick={() => onComplete(task.id)}
              >
                <i className="bi bi-check-circle me-2" aria-hidden="true"></i>
                Elvégeztem
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
