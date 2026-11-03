import type { MouseEventHandler } from "react";

interface SubmitButtonProps {
  loading: boolean;
  disabled?: boolean;
  text: string;
  loadingText?: string;
  icon?: string;
  className?: string;
  type?: "button" | "submit";
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

export default function SubmitButton({
  loading,
  disabled = false,
  text,
  loadingText = "Mentés...",
  icon = "bi-check-lg",
  className = "",
  type = "submit",
  onClick,
}: SubmitButtonProps) {
  return (
    <button
      type={type}
      className={`btn btn-primary w-100 ${className}`}
      disabled={loading || disabled}
      onClick={onClick}
    >
      {loading ? (
        <>
          <span
            className="spinner-border spinner-border-sm me-2"
            aria-hidden="true"
          ></span>
          {loadingText}
        </>
      ) : (
        <>
          <i className={`bi ${icon} me-2`} aria-hidden="true"></i>
          {text}
        </>
      )}
    </button>
  );
}
