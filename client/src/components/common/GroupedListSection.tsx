import { useId, useState } from "react";
import type { ReactNode } from "react";

interface GroupedListSectionProps {
  title: string;
  count: number;
  children: ReactNode;
  defaultOpen?: boolean;
}

export default function GroupedListSection({
  title,
  count,
  children,
  defaultOpen = true,
}: GroupedListSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const generatedId = useId();

  const contentId = `grouped-section-${generatedId.replace(/:/g, "")}`;

  return (
    <section className="card border shadow-sm overflow-hidden">
      <h2 className="h6 mb-0">
        <button
          type="button"
          className="card-header task-section-head border-0 rounded-0 text-white w-100 d-flex align-items-center justify-content-between px-3 py-2"
          onClick={() => setIsOpen((current) => !current)}
          aria-expanded={isOpen}
          aria-controls={contentId}
          aria-label={isOpen ? `${title} összecsukása` : `${title} kibontása`}
        >
          <span className="fw-bold text-white text-nowrap">
            {title}

            <span className="fw-normal ms-2">({count})</span>
          </span>

          <i
            className={`bi ${
              isOpen ? "bi-caret-up-fill" : "bi-caret-down-fill"
            }`}
            aria-hidden="true"
          />
        </button>
      </h2>

      <div id={contentId} hidden={!isOpen}>
        {children}
      </div>
    </section>
  );
}
