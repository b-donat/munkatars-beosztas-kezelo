import { useEffect, type ReactNode } from "react";

interface ModalProps {
  id: string;
  open: boolean;
  title: string;
  children: ReactNode;
  headerEnd?: ReactNode;
  footerStart?: ReactNode;
  bodyHeader?: ReactNode;
  scrollable?: boolean;

  confirmText?: string;
  loadingText?: string;
  cancelText?: string;
  isLoading?: boolean;
  confirmDisabled?: boolean;
  confirmVariant?: "primary" | "danger";

  onConfirm: () => void;
  onClose: () => void;
}

export default function Modal({
  id,
  open,
  title,
  children,
  headerEnd,
  bodyHeader,
  footerStart,
  scrollable = false,
  confirmText = "Mentés",
  loadingText = "Mentés...",
  cancelText = "Mégse",
  isLoading = false,
  confirmDisabled = false,
  confirmVariant = "primary",
  onConfirm,
  onClose,
}: ModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isLoading) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, isLoading, onClose]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const ogOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = ogOverflow;
    };
  }, [open]);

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
        aria-labelledby={`${id}-title`}
      >
        <div
          className={`modal-dialog modal-dialog-centered ${
            scrollable ? "modal-dialog-scrollable" : ""
          }`}
        >
          <div className="modal-content shadow">
            <div className="modal-header">
              <h2 id={`${id}-title`} className="modal-title fs-4">
                {title}
              </h2>

              <div className="d-flex align-items-center gap-3 ms-auto">
                {headerEnd}

                <button
                  type="button"
                  className="btn-close"
                  aria-label="Bezárás"
                  disabled={isLoading}
                  onClick={onClose}
                />
              </div>
            </div>

            {bodyHeader && (
              <div className="border-bottom p-3">{bodyHeader}</div>
            )}

            <div className="modal-body">{children}</div>

            <div className="modal-footer d-flex justify-content-between">
              <div>{footerStart}</div>

              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-eto-gold"
                  type="button"
                  onClick={onClose}
                  disabled={isLoading}
                >
                  {cancelText}
                </button>

                <button
                  className={`btn btn-${confirmVariant}`}
                  type="button"
                  onClick={onConfirm}
                  disabled={isLoading || confirmDisabled}
                >
                  {isLoading ? loadingText : confirmText}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        className="modal-backdrop fade show"
        onClick={isLoading ? undefined : onClose}
      />
    </>
  );
}
