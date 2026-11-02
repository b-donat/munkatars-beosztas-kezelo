import useModalBehavior from "../hooks/useModalBehavior";
import { useCallback, useId } from "react";

interface ConfirmPopupProps {
  open: boolean;
  title: string;
  message: string;
  confText?: string;
  cancText?: string;
  loading?: boolean;
  loadingText?: string;
  confVariant?: "primary" | "danger";
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmPopup({
  open,
  title,
  message,
  confText = "Igen",
  cancText = "Mégse",
  loading = false,
  loadingText = "Küldés...",
  confVariant = "primary",
  onConfirm,
  onClose,
}: ConfirmPopupProps) {
  const titleId = useId();
  const handleModalClose = useCallback(() => {
    if (!loading) {
      onClose();
    }
  }, [loading, onClose]);
  useModalBehavior(open, handleModalClose);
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
        aria-labelledby={titleId}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            handleModalClose();
          }
        }}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow">
            <div className="modal-header">
              <h2 className="modal-title fs-5" id={titleId}>
                {title}
              </h2>
              <button
                type="button"
                className="btn-close"
                onClick={handleModalClose}
                aria-label="Bezárás"
                disabled={loading}
              ></button>
            </div>

            <div className="modal-body">
              <p className="mb-0">{message}</p>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-eto-gold"
                onClick={handleModalClose}
                disabled={loading}
              >
                {cancText}
              </button>

              <button
                type="button"
                className={`btn btn-${confVariant} d-inline-flex align-items-center gap-2`}
                onClick={onConfirm}
                disabled={loading}
                aria-busy={loading}
              >
                {loading && (
                  <span
                    className="spinner-border spinner-border-sm"
                    aria-hidden="true"
                  ></span>
                )}

                {loading ? loadingText : confText}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" aria-hidden="true"></div>
    </>
  );
}
