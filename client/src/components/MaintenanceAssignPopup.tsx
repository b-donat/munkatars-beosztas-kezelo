import { useState, type SubmitEvent } from "react";
import type { MaintenanceTask, MaintenanceWorker } from "../types/maintenance";
import useModalBehavior from "../hooks/useModalBehavior";
import FormLabel from "./FormLabel";
import SubmitButton from "./SubmitButton";

interface MaintenanceAssignPopupProps {
  task: MaintenanceTask | null;
  workers: MaintenanceWorker[];
  loading: boolean;

  onAssign: (
    taskId: number,
    primaryWorkerId: number,
    secondaryWorkerIds: number[],
  ) => void;
  onClose: () => void;
}

export default function MaintenanceAssignPopup({
  task,
  workers,
  loading,
  onAssign,
  onClose,
}: MaintenanceAssignPopupProps) {
  const [primaryWorkerId, setPrimaryWorkerId] = useState<number | null>(null);

  function handleClose() {
    if (!loading) {
      onClose();
    }
  }

  useModalBehavior(task !== null, handleClose);

  if (!task) {
    return null;
  }

  const taskId = task.id;

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading || primaryWorkerId === null) {
      return;
    }
    onAssign(taskId, primaryWorkerId, []);
  }

  return (
    <>
      <div
        className="modal d-block show fade"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="maintenance-assign-title"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            handleClose();
          }
        }}
      >
        <div className="modal-dialog modal-dialog-centered">
          <form
            className="modal-content shadow-sm border-0"
            onSubmit={handleSubmit}
          >
            <div className="modal-header">
              <div>
                <div className="text-body-secondary small">#{task.id}</div>

                <h2
                  className="modal-title mb-0 h5"
                  id="maintenance-assign-title"
                >
                  Feladat kiosztása
                </h2>
              </div>

              <button
                type="button"
                className="btn-close"
                aria-label="Bezárás"
                onClick={handleClose}
                disabled={loading}
              />
            </div>

            <div className="modal-body">
              <div className="fw-semibold text-break mb-3">{task.title}</div>

              <FormLabel htmlFor="maintenance-assign-primary-worker" required>
                Felelős karbantartó
              </FormLabel>

              <select
                id="maintenance-assign-primary-worker"
                className="form-select"
                value={primaryWorkerId ?? ""}
                onChange={(e) =>
                  setPrimaryWorkerId(
                    e.target.value === "" ? null : Number(e.target.value),
                  )
                }
                required
                disabled={loading}
              >
                <option value="">Válassz karbantartót</option>

                {workers.map((worker) => (
                  <option value={worker.id} key={worker.id}>
                    {worker.lastName} {worker.firstName}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-footer">
              <div className="row g-2 w-100">
                <div className="col-6">
                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100"
                    disabled={loading}
                    onClick={handleClose}
                  >
                    Mégse
                  </button>
                </div>
                <div className="col-6">
                  <SubmitButton
                    loading={loading}
                    text="Kiosztás"
                    loadingText="Kiosztás..."
                    icon="bi-person-check"
                    disabled={primaryWorkerId === null}
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop show fade" aria-hidden="true" />
    </>
  );
}
