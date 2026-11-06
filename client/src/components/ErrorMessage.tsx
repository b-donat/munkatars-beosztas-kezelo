type ErrorMessageProps = {
  message: string;
  onClose?: () => void;
};

export default function ErrorMessage({ message, onClose }: ErrorMessageProps) {
  return (
    <div
      className={`alert alert-danger text-center mb-3 py-2 px-3
    ${onClose ? "alert-dismissible fade show pe-5" : ""}
    `}
      role="alert"
    >
      <div className="d-flex align-items-center justify-content-center">
        <i
          className="bi 	bi-exclamation-triangle-fill me-2"
          aria-hidden="true"
        />
        {message}
      </div>

      {onClose && (
        <button
          type="button"
          className="btn-close"
          aria-label="Bezárás"
          onClick={onClose}
        />
      )}
    </div>
  );
}
