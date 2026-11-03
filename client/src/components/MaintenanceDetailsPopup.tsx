import StatusBadge from "./StatusBadge";

import type { MaintenanceTask } from "../types/maintenance";

import useModalBehavior from "../hooks/useModalBehavior";
import { formatDateTime } from "../utils/dateFormat";
import SubmitButton from "./SubmitButton";

import {
  getMaintenancePriorityClass,
  formatMaintenanceLocation,
} from "../utils/maintenanceFormat";

import { useState } from "react";
import FormLabel from "./FormLabel";

interface MaintenanceDetailsPopupProps {
  task: MaintenanceTask | null;
  loading?: boolean;
  variant?: "worker" | "manager";
  onClose: () => void;
  onApprove?: (taskId: number) => void;
  onReturnToRework?: (taskId: number, managerNote: string) => void;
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
  variant = "worker",
  loading = false,
  onClose,
  onApprove,
  onReturnToRework,
}: MaintenanceDetailsPopupProps) {
  const showInspection =
    variant === "manager" &&
    task?.status === "COMPLETED" &&
    task.requiresApproval &&
    onApprove !== undefined &&
    onReturnToRework !== undefined;

  const [reworkAddition, setReworkAddition] = useState("");

  const [reworkAdditionInvalid, setReworkAdditionInvalid] = useState(false);

  function handleClose() {
    if (!loading) {
      onClose();
    }
  }

  useModalBehavior(task !== null, handleClose);
  if (!task) {
    return null;
  }

  const locationName = formatMaintenanceLocation(task.location);

  const priorityClass = getMaintenancePriorityClass(task.priority);

  const reworkAdditionId = `maintenance-rework-addition-${task.id}`;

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
            handleClose();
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
                onClick={handleClose}
                disabled={loading}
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
                    Prioritás: {task.priority}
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
              {task.managerNote && !showInspection && (
                <div
                  className={`rounded p-3 mb-2 ${variant === "worker" && task.status === "REWORK" ? "border border-warning-subtle bg-warning-subtle" : "bg-body-tertiary"}`}
                >
                  <div className="small mb-1 text-body-secondary">
                    {variant === "worker"
                      ? "Vezetői javítási utasítások"
                      : "Vezetői megjegyzések"}
                  </div>
                  <div className="fw-semibold text-break text-pre-wrap">
                    {task.managerNote}
                  </div>
                </div>
              )}
              {task.workNote && (
                <div className="bg-body-tertiary rounded p-3 mb-2">
                  <div className="small mb-1 text-body-secondary">
                    Karbantartói megjegyzés
                  </div>
                  <div className="fw-semibold text-break text-pre-wrap">
                    {task.workNote}
                  </div>
                </div>
              )}

              {showInspection && (
                <div>
                  {task.managerNote && (
                    <div className="bg-body-tertiary rounded p-3 mb-2">
                      <div className="small mb-1 text-body-secondary">
                        Korábbi vezetői megjegyzések
                      </div>

                      <div className="fw-semibold text-break text-pre-wrap">
                        {task.managerNote}
                      </div>
                    </div>
                  )}

                  <FormLabel htmlFor={reworkAdditionId}>
                    Új vezetői megjegyzés
                  </FormLabel>

                  <textarea
                    id={reworkAdditionId}
                    className={`form-control ${reworkAdditionInvalid ? "is-invalid" : ""}`}
                    rows={3}
                    value={reworkAddition}
                    onChange={(e) => {
                      const nextValue = e.target.value;
                      setReworkAddition(nextValue);

                      if (nextValue.trim() !== "") {
                        setReworkAdditionInvalid(false);
                      }
                    }}
                    placeholder="Mit kell még javítani?"
                    disabled={loading}
                  />

                  {reworkAdditionInvalid && (
                    <div className="invalid-feedback">
                      A javításra visszaküldéshez új vezetői megjegyzés
                      szükséges.
                    </div>
                  )}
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
            {showInspection && (
              <div className="modal-footer">
                <div className="row g-2 w-100">
                  <div className="col-12 col-sm-6">
                    <button
                      type="button"
                      className="btn btn-outline-eto-gold w-100"
                      disabled={loading}
                      onClick={() => {
                        const normalizedReworkAddition = reworkAddition.trim();
                        if (normalizedReworkAddition === "") {
                          setReworkAdditionInvalid(true);
                          document.getElementById(reworkAdditionId)?.focus();
                          return;
                        }
                        onReturnToRework?.(task.id, normalizedReworkAddition);
                      }}
                    >
                      <i
                        className="bi bi-arrow-counterclockwise me-2"
                        aria-hidden="true"
                      ></i>
                      Javításra visszaküldés
                    </button>
                  </div>

                  <div className="col-12 col-sm-6">
                    <SubmitButton
                      type="button"
                      loading={loading}
                      disabled={onApprove === undefined}
                      text="Elfogadás"
                      loadingText="Elfogadás..."
                      icon="bi-check-lg"
                      onClick={() => onApprove?.(task.id)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" aria-hidden="true"></div>
    </>
  );
}
