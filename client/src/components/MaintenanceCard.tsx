import type { MaintenanceTask } from "../types/maintenance";
import { formatDateTime } from "../utils/dateFormat";
import { useState } from "react";
import StatusBadge from "./StatusBadge";

import {
  formatMaintenanceLocation,
  formatMaintenanceWorker,
  formatMaintenanceWorkers,
  getMaintenancePriorityClass,
  getPrimaryMaintenanceWorker,
  getSecondaryMaintenanceWorkers,
} from "../utils/maintenanceFormat";

interface MaintenanceCardProps {
  task: MaintenanceTask;
  onOpenDetails: (id: number) => void;
  onComplete?: (id: number) => void;
  variant?: "worker" | "manager";
  currentWorkerId?: number;
  onAssign?: (taskId: number) => void;
  onCancel?: (taskId: number) => void;
}

export default function MaintenanceCard({
  task,
  onOpenDetails,
  onComplete,
  variant = "worker",
  currentWorkerId,
  onAssign,
  onCancel,
}: MaintenanceCardProps) {
  const [currentTime] = useState(() => Date.now());

  const overdue =
    task.dueAt !== null &&
    new Date(task.dueAt).getTime() < currentTime &&
    task.status !== "CANCELLED" &&
    task.status !== "COMPLETED" &&
    task.status !== "APPROVED";

  const priorityClass = getMaintenancePriorityClass(task.priority);

  const locationName = formatMaintenanceLocation(task.location);

  const roleManager = variant === "manager";

  const primaryWorker = getPrimaryMaintenanceWorker(task.assignments);
  const primaryWorkerName = formatMaintenanceWorker(primaryWorker);
  const secondaryWorkers = getSecondaryMaintenanceWorkers(task.assignments);
  const secondaryWorkerNames = formatMaintenanceWorkers(secondaryWorkers);

  const isPrimaryWorker =
    primaryWorker !== null && primaryWorker.id === currentWorkerId;

  const canComplete =
    !roleManager &&
    isPrimaryWorker &&
    onComplete !== undefined &&
    (task.status === "ASSIGNED" || task.status === "REWORK");

  const canAssign =
    roleManager && task.status === "INCOMING" && onAssign !== undefined;

  const canCancel =
    roleManager &&
    onCancel !== undefined &&
    (task.status === "ASSIGNED" ||
      task.status === "REWORK" ||
      task.status === "INCOMING");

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
            {roleManager ? (
              <StatusBadge status={task.status} />
            ) : (
              task.status === "REWORK" && (
                <span
                  className="status-badge-maintenance d-inline-flex align-items-center justify-content-center"
                  aria-label="Javítandó"
                  title="Javítandó"
                >
                  <i className="bi bi-tools" aria-hidden="true"></i>
                </span>
              )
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
              Prioritás: {task.priority}
            </span>
          )}

          {task.dueAt && (
            <span
              className={`badge ${overdue ? "bg-danger-subtle text-danger-emphasis" : "bg-body-secondary fw-normal text-body-emphasis"}`}
            >
              {overdue && (
                <i
                  className="bi bi-exclamation-square-fill me-1"
                  aria-hidden="true"
                />
              )}
              {formatDateTime(task.dueAt)}
            </span>
          )}
        </div>
        <p className="small text-body-secondary text-break mb-2 limit-description-length">
          {task.description}
        </p>
        {roleManager && (
          <div className="border-top pt-2 mt-2">
            <div className="small text-body-secondary">Felelős karbantartó</div>
            <div className="fw-semibold text-break">{primaryWorkerName}</div>

            {secondaryWorkers.length > 0 && (
              <>
                <div className="small text-body-secondary mt-2">
                  További karbantartók
                </div>
                <div className="small text-break">{secondaryWorkerNames}</div>
              </>
            )}
          </div>
        )}
        {(canAssign || canComplete || canCancel) && (
          <div className="row g-2 mt-auto pt-3">
            {canCancel && (
              <div
                className={
                  canAssign ? "col-6" : "col-12 d-flex justify-content-end"
                }
              >
                <button
                  type="button"
                  className="btn btn-outline-eto-gold w-100 mb-2"
                  onClick={() => onCancel?.(task.id)}
                >
                  <i className="bi bi-trash-fill me-2" aria-hidden="true" />
                  Törlés
                </button>
              </div>
            )}
            {canAssign && (
              <div className={canCancel ? "col-6" : "col-12"}>
                <button
                  type="button"
                  className="btn btn-primary w-100"
                  onClick={() => onAssign?.(task.id)}
                >
                  <i className="bi bi-person-check me-2" aria-hidden="true" />
                  Kiosztás
                </button>
              </div>
            )}
          </div>
        )}

        {canComplete && (
          <div className="row justify-content-end mt-auto">
            <div className="col-12 col-sm-auto">
              <button
                type="button"
                className="btn btn-primary w-100 px-sm-4"
                onClick={() => onComplete?.(task.id)}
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
