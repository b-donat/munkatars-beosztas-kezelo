import type { ReactNode } from "react";

interface FormLabelProps {
  htmlFor: string;
  children?: ReactNode;
  required?: boolean;
}

export default function FormLabel({
  htmlFor,
  children,
  required = false,
}: FormLabelProps) {
  return (
    <label htmlFor={htmlFor} className="form-label fw-semibold">
      {children}

      {required && (
        <>
          <span className="text-danger ms-1" aria-hidden="true">
            *
          </span>
          <span className="visually-hidden">kötelező</span>
        </>
      )}
    </label>
  );
}
