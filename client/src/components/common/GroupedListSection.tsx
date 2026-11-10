import { useId, useState } from "react";
import type { ReactNode } from "react";

interface GroupedListSectionProps {
  title: string;
  count: number;
  children: ReactNode;
  defaultOpen?: boolean;
  headerStart?: ReactNode;
  headerEnd?: ReactNode;
}

export default function GroupedListSection({
  title,
  count,
  children,
  defaultOpen = true,
  headerStart,
  headerEnd,
}: GroupedListSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const generatedId = useId();

  const contentId = `grouped-section-${generatedId.replace(/:/g, "")}`;

  return (
    <section className="card border shadow-sm overflow-hidden">
      <div className="task-section-head d-flex align-items-stretch">
        {headerStart && (
          <div className="d-flex align-items-center ps-3">{headerStart}</div>
        )}

        <h2 className="h6 mb-0 flex-grow-1 min-w-0">
          <button
            type="button"
            className="btn border-0 rounded-0 text-white w-100 h-100 d-flex align-items-center justify-content-between gap-3 px-3 py-2 text-start"
            onClick={() => setIsOpen((current) => !current)}
            aria-expanded={isOpen}
            aria-controls={contentId}
            aria-label={isOpen ? `${title} összecsukása` : `${title} kibontása`}
          >
            <span className="fw-bold text-white text-truncate">
              {title}

              <span className="fw-normal ms-2">({count})</span>
            </span>

            {!headerEnd && (
              <i
                className={`bi flex-shrink-0 ${
                  isOpen ? "bi-caret-up-fill" : "bi-caret-down-fill"
                }`}
                aria-hidden="true"
              />
            )}
          </button>
        </h2>

        {headerEnd && (
          <div className="d-flex align-items-center gap-2 pe-3">
            {headerEnd}

            <button
              type="button"
              className="btn border-0 text-white p-1"
              onClick={() => setIsOpen((current) => !current)}
              aria-expanded={isOpen}
              aria-controls={contentId}
              aria-label={
                isOpen ? `${title} összecsukása` : `${title} kibontása`
              }
            >
              <i
                className={`bi ${
                  isOpen ? "bi-caret-up-fill" : "bi-caret-down-fill"
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>

      <div id={contentId} hidden={!isOpen}>
        {children}
      </div>
    </section>
  );
}
