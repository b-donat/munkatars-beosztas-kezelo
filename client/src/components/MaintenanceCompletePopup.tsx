import type { MaintenanceTask } from "../types/maintenance";
import useModalBehavior from "../hooks/useModalBehavior";

import { useState, type SubmitEvent } from "react";
import { formatMaintenanceLocation } from "../utils/maintenanceFormat";
import SubmitButton from "./SubmitButton";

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
  const [workNote, setWorkNote] = useState("");

  function handleClose() {
    if (!loading) {
      onClose();
    }
  }

  useModalBehavior(task !== null, handleClose);

  if (!task) {
    return null;
  }

  const isRework = task.status === "REWORK";

  const workNoteValid = !isRework || workNote.trim().length >= 5;

  const locationName = formatMaintenanceLocation(task.location);

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    const normWorkNote = workNote.trim();

    if (loading || !workNoteValid) {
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
              className={`modal-header align-items-start ${isRework ? "" : "border-0"}`}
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

            {isRework && (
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
                    className="form-control maintenance-work-note"
                    id={`maintenance-worker-note-${task.id}`}
                    value={workNote}
                    rows={4}
                    minLength={5}
                    maxLength={255}
                    onChange={(e) => setWorkNote(e.target.value)}
                    placeholder="Röviden írd le az elvégzett munkát... (Legalább 5 karakter)"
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
                    className=" btn btn-outline-eto-gold w-100"
                    onClick={handleClose}
                    disabled={loading}
                  >
                    Mégse
                  </button>
                </div>
                <div className="col-6">
                  <SubmitButton
                    loading={loading}
                    disabled={!workNoteValid}
                    text={isRework ? "Mentés" : "Igen, elvégeztem"}
                    loadingText="Mentés"
                    icon="bi-check-circle"
                  />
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
