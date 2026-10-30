import type { MaintenanceTask } from "../types/maintenance";
import useModalBehavior from "../hooks/useModalBehavior";

import { useState, type SubmitEvent } from "react";

interface MaintenanceCompletePopupProps {
  task: MaintenanceTask | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: (workNote: string) => void;
}

export default function MaintenanceCompletePopup({
  task,
  loading,
  onClose,
  onConfirm,
}: MaintenanceCompletePopupProps) {
  const [workNote, setWorkNote] = useState(() => task?.workNote ?? "");

  function handleClose() {
    if (!loading) {
      onClose();
    }
  }

  useModalBehavior(task !== null, handleClose);

  if (!task) {
    return null;
  }

  const bodyExist = task.status === "REWORK";

  const locationName = [
    task.location.area.name,
    task.location.name,
    task.location.roomNumber ? `${task.location.roomNumber}. szoba` : null,
  ]
    .filter(Boolean)
    .join(" - ");

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    const normWorkNote = workNote.trim();

    if (loading) {
      return;
    }
    onConfirm(normWorkNote);
  }

  return (
    <>
      <div
        className="modal fade show d-block"
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby={`maintenance-complete-title-${task.id}`}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !loading) {
            handleClose();
          }
        }}
      >
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
          <form
            onSubmit={handleSubmit}
            className="modal-content border-0 shadow-sm"
          >
            <div
              className={`modal-header align-items-start ${bodyExist ? "" : "border-0"}`}
            >
              <div className="min-w-0">
                <h2
                  className="modal-title h5 mb-0"
                  id={`maintenance-complete-title-${task.id}`}
                >
                  Feladat készre jelentése
                </h2>
                <div className="text-body-secondary small">
                  #{task.id} - {task.title} - {locationName}{" "}
                </div>
              </div>
              <button
                type="button"
                className="btn-close mt-1"
                onClick={handleClose}
                disabled={loading}
                aria-label="Bezárás"
              ></button>
            </div>

            {bodyExist && (
              <div className="modal-body pb-0">
                <div className="alert alert-warning" role="note">
                  <div className="mb-1 fw-bold"> Javítási visszajelzés</div>
                  <div className="text-break">{task.managerNote}</div>
                </div>

                <div>
                  <label
                    htmlFor={`maintenance-worker-note-${task.id}`}
                    className="form-label fw-semibold"
                  >
                    Mit javítottál?
                  </label>

                  <textarea
                    className="form-control"
                    id={`maintenance-worker-note-${task.id}`}
                    value={workNote}
                    rows={4}
                    onChange={(e) => setWorkNote(e.target.value)}
                    placeholder="Röviden írd le az elvégzett munkát..."
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            <div className="modal-footer border-0">
              <div className="row g-2 w-100">
                <div className="col-6">
                  <button
                    type="button"
                    className=" btn btn-outline-secondary w-100"
                    onClick={onClose}
                    disabled={loading}
                  >
                    Mégse
                  </button>
                </div>
                <div className="col-6">
                  <button type="submit" className="btn btn-primary w-100">
                    {loading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          aria-hidden="true"
                        ></span>
                        Mentés...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2"></i>
                        Mentés
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop fade show" aria-hidden="true" />
    </>
  );
}
