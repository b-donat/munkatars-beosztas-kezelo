import { useEffect, useState } from "react";

interface RecleanNotePopupProps {
  open: boolean;
  areaName: string;
  taskName: string;
  inspectorNote: string;
  initialCleanerNote?: string;
  loading?: boolean;
  onSave: (note: string) => void | Promise<void>;
  onClose: () => void;
}

export default function RecleanNotePopup({
  open,
  areaName,
  taskName,
  inspectorNote,
  initialCleanerNote = "",
  loading = false,
  onSave,
  onClose,
}: RecleanNotePopupProps) {
  const [cleanerNote, setCleanerNote] = useState(initialCleanerNote);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    }

    document.body.classList.add("overflow-hidden");
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.classList.remove("overflow-hidden");
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, loading, onClose]);

  if (!open) {
    return null;
  }

  const trimmedNote = cleanerNote.trim();
  const canSave = trimmedNote.length > 0 && !loading;

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reclean-note-title"
        onMouseDown={(event) => {
          if (!loading && event.target === event.currentTarget) {
            onClose();
          }
        }}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow">
            <div className="modal-header border-0 pb-0">
              <div>
                <h2 id="reclean-note-title" className="modal-title fs-4">
                  Visszaküldött feladat
                </h2>
                <div className="text-warning-emphasis fw-semibold mt-2">
                  {areaName} . {taskName}
                </div>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label="Bezárás"
                disabled={loading}
              ></button>
            </div>

            <div className="modal-body">
              <div className="bg-warning-subtle text-warning-emphasis rounded-1 p-3 mb-3">
                <div className="fw-bold mb-2">Ellenőri megjegyzés</div>

                <p className="mb-0">{inspectorNote}</p>
              </div>

              <label htmlFor="cleaner-note" className="form-label fw-bold">
                Takarítói megjegyzés
              </label>

              <textarea
                id="cleaner-note"
                className="form-control"
                value={cleanerNote}
                rows={5}
                onChange={(event) => setCleanerNote(event.target.value)}
                maxLength={400}
                disabled={loading}
                placeholder="Mi volt az oka a hiányosságnak?"
              ></textarea>

              <div className="d-flex justify-content-between small text-body-secondary mt-1">
                <span>A javítás után küldd ellenőrzésre a feladatot</span>

                <span>{cleanerNote.length}/400</span>
              </div>
            </div>

            <div className="modal-footer">
              <div className="row g-2 w-100">
                <div className="col-12 col-sm">
                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100"
                    onClick={onClose}
                    disabled={loading}
                  >
                    Bezárás
                  </button>
                </div>
                <div className="col-12 col-sm">
                  <button
                    type="button"
                    className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                    onClick={() => onSave(trimmedNote)}
                    disabled={!canSave}
                  >
                    {loading && (
                      <span
                        className="spinner-border spinner-border-sm"
                        aria-hidden="true"
                      ></span>
                    )}
                    {loading ? "Mentés..." : "Megjegyzés mentése"}
                  </button>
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
