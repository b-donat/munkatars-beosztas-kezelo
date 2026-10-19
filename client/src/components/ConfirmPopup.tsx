import { use, useEffect } from "react";

interface ConfirmPopupProps {
  open: boolean;
  title: string;
  message: string;
  confText?: string;
  cancText?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmPopup({
  open,
  title,
  message,
  confText = "Igen",
  cancText = "Mégse",
  onConfirm,
  onClose,
}: ConfirmPopupProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    document.body.classList.add("overflow-hidden");
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.classList.remove("overflow-hidden");
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }
  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="completed-task-title"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow">
            <div className="modal-header">
              <h2 className="modal-title fs-5" id="completed-task-title">
                {title}
              </h2>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label="Bezárás"
              ></button>
            </div>

            <div className="modal-body">
              <p className="mb-0">{message}</p>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onClose}
              >
                {cancText}
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={onConfirm}
              >
                {confText}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div
        className="modal-backdrop fade show"
        onClick={onClose}
        aria-hidden="true"
      ></div>
    </>
  );
}
