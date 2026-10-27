import StatusBadge from "./StatusBadge";

import type { MaintenanceTask } from "../types/maintenance";
import { formatDateTime } from "../utils/dateFormat";
import useModalBehavior from "../hooks/useModalBehavior";

interface MaintenanceDetailsPopupProps {
  task: MaintenanceTask | null;
  onClose: () => void;
}

interface DetailItemProps {
  label: string;
  value: string;
}

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <div>
      <div className="small text-body-secondary">{label}</div>
      <div className="fw-semibold text-break">{value} </div>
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

  const workerName = task.maintenanceWorker
    ? `${task.maintenanceWorker.lastName} ${task.maintenanceWorker.firstName}`
    : "Nincsen";

  const locationName = [
    task.location.area.name,
    task.location.name,
    task.location.roomNumber ? `${task.location.roomNumber}. helyiség` : null,
  ]
    .filter(Boolean)
    .join(" - ");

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
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down">
          <div className="modal-content border-0 shadow-sm">
            <div className="modal-header">
              <div className="min-w-0">
                <h2
                  className="modal-title h5 fw-bold text-break"
                  id={`maintenance-details-title-${task.id}`}
                >
                  {task.title}
                </h2>
                <div className="small text-body-secondary">
                  Karbantartási feladat - #{task.id}
                </div>
              </div>
              <button
                type="button"
                className="btn-close"
                aria-label="Bezárás"
                onClick={onClose}
              ></button>
            </div>

            <div className="modal-body">
              <div className="d-flex align-items-start justify-content-between gap-3 mb-4">
                <div>
                  <div className="small text-body-secondary">Prioritáss</div>

                  <div className="fw-bold">{task.priority ?? "-"}</div>
                </div>

                <StatusBadge status={task.status}></StatusBadge>
              </div>

              <section className="mb-4">
                <h2 className="h6 fw-bold mb-3">Helyszín</h2>
                <DetailItem value={locationName} label="Terület, helyiség" />
              </section>

              <section className="mb-4">
                <h2 className="h6 fw-bold mb-3">Leírás</h2>

                <div className="bg-body-tertiary rounded p-3 text-break">
                  {task.description}
                </div>
              </section>

              <section className="mb-4">
                <h2 className="h6 fw-bold mb-3">Kijelölés</h2>
                <DetailItem value={workerName} label="Karbantartó" />
              </section>

              <section className="mb-4">
                <h3 className="h6 fw-bold mb-3">Időpontok</h3>
                <div className="d-flex flex-column gap-3">
                  <DetailItem
                    value={formatDateTime(task.createdAt)}
                    label="Létrehozva"
                  />

                  {task.dueAt && (
                    <DetailItem
                      value={formatDateTime(task.dueAt)}
                      label="Létrehozva"
                    />
                  )}

                  {task.assignedAt && (
                    <DetailItem
                      value={formatDateTime(task.assignedAt)}
                      label="Kiosztva"
                    />
                  )}

                  {task.completedAt && (
                    <DetailItem
                      value={formatDateTime(task.completedAt)}
                      label="Teljesítve"
                    />
                  )}

                  {task.inspectedAt && (
                    <DetailItem
                      value={formatDateTime(task.inspectedAt)}
                      label="Ellenőrizve"
                    />
                  )}
                </div>
              </section>

              {task.workNote && (
                <section className="mb-4">
                  <h3 className="h6 fw-bold mb-2">Karbantartói megjegyzés</h3>

                  <div className="bg-body-tertiary rounded p-3 text-break">
                    {task.workNote}
                  </div>
                </section>
              )}

              {task.managerNote && (
                <section className="mb-4">
                  <h3 className="h6 fw-bold mb-2">
                    Karbantartás vezetői megjegyzés
                  </h3>

                  <div className="bg-body-tertiary rounded p-3 text-break">
                    {task.managerNote}
                  </div>
                </section>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-primary w-100"
              >
                Bezárás
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show"></div>
    </>
  );
}
