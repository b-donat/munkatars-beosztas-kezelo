import StatusBadge from "./StatusBadge";

import type { MaintenanceTask } from "../types/maintenance";

import useModalBehavior from "../hooks/useModalBehavior";
import { formatDateTime } from "../utils/dateFormat";

interface MaintenanceDetailsPopupProps {
  task: MaintenanceTask | null;
  onClose: () => void;
}

interface MaintenanceDateItemProps {
  label: string;
  value: string;
}

function MaintenanceDateItem({ label, value }: MaintenanceDateItemProps) {
  return (
    <div className="bg-body-tertiary rounded p-3 h-100">
      <div className="small text-body-secondary mb-1">{label}</div>

      <div className="fw-semibold text-break">{value}</div>
    </div>
  );
}

export default function MaintenanceDetailsPopup({
  task,
  onClose,
}: MaintenanceDetailsPopupProps) {
  useModalBehavior(task !== null, onClose);
  if (!task) {
    return null;
  }

  const locationName = [
    task.location.area.name,
    task.location.name,
    task.location.roomNumber ? `${task.location.roomNumber}. helyiség` : null,
  ]
    .filter(Boolean)
    .join(" - ");

  const priorityClass =
    task.priority !== null && task.priority >= 6
      ? "bg-danger-subtle text-danger-emphasis"
      : task.priority !== null && task.priority >= 4
        ? "bg-warning-subtle text-warning-emphasis"
        : "bg-body-secondary text-body-emphasis";

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`maintenance-details-title-${task.id}`}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
      >
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
          <div className="modal-content border-0 shadow-sm">
            <div className="modal-header">
              <div className="min-w-0">
                <div className="small text-body-secondary">#{task.id}</div>
                <h2
                  className="modal-title h5 fw-bold text-break"
                  id={`maintenance-details-title-${task.id}`}
                >
                  {task.title}
                </h2>
              </div>
              <button
                type="button"
                className="btn-close"
                aria-label="Bezárás"
                onClick={onClose}
              ></button>
            </div>

            <div className="modal-body">
              <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                {task.priority !== null && (
                  <span className={`badge ${priorityClass}`}>
                    <i
                      className="bi bi-exclamation-diamond fw-bold me-1"
                      aria-hidden="true"
                    ></i>
                    Prioritás: {task.priority ?? "-"}
                  </span>
                )}
                <StatusBadge status={task.status} />
              </div>

              <div className="bg-body-tertiary rounded p-3 mb-2">
                <div className="small mb-1 text-body-secondary">Helyszín</div>
                <div className="fw-semibold text-break">{locationName}</div>
              </div>

              <div className="bg-body-tertiary rounded p-3 mb-2">
                <div className="small mb-1 text-body-secondary">Leírás</div>
                <div className="fw-semibold text-break">{task.description}</div>
              </div>
              {task.managerNote && (
                <div className="bg-body-tertiary rounded p-3 mb-2">
                  <div className="small mb-1 text-body-secondary">
                    Vezetői megjegyzés
                  </div>
                  <div className="fw-semibold text-break">
                    {task.managerNote}
                  </div>
                </div>
              )}
              {task.workNote && (
                <div className="bg-body-tertiary rounded p-3 mb-2">
                  <div className="small mb-1 text-body-secondary">
                    Karbantartói megjegyzés
                  </div>
                  <div className="fw-semibold text-break">{task.workNote}</div>
                </div>
              )}

              <div className="mt-3">
                <h3 className="h6 fw-bold mb-3">Időpontok</h3>
                <div className="row g-2">
                  <div className="col-12 col-sm-6">
                    <MaintenanceDateItem
                      label="Létrehozva"
                      value={formatDateTime(task.createdAt)}
                    />
                  </div>
                  {task.dueAt && (
                    <div className="col-12 col-sm-6">
                      <MaintenanceDateItem
                        label="Határidő"
                        value={formatDateTime(task.dueAt)}
                      />
                    </div>
                  )}

                  {task.completedAt && (
                    <div className="col-12 col-sm-6">
                      <MaintenanceDateItem
                        label="Teljesítve"
                        value={formatDateTime(task.completedAt)}
                      />
                    </div>
                  )}
                  {task.inspectedAt && (
                    <div className="col-12 col-sm-6">
                      <MaintenanceDateItem
                        label="Ellenőrizve"
                        value={formatDateTime(task.inspectedAt)}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" aria-hidden="true"></div>
    </>
  );
}
