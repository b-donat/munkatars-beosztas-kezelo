import type { CleaningTaskStatus } from "../types/status";
import StatusBadge from "./StatusBadge";

interface TaskRowProps {
  id: number;
  title: string | null;
  locationName: string;
  status: CleaningTaskStatus;
  selected: boolean;
  onSelectChange: (id: number, selected: boolean) => void;
  onOpenRecleanNote?: (id: number) => void;
}

export default function TaskRow({
  id,
  title,
  locationName,
  status,
  selected,
  onSelectChange,
  onOpenRecleanNote,
}: TaskRowProps) {
  const isDone = status === "COMPLETED" || status === "APPROVED";
  const isReclean = status === "RECLEAN";

  const taskLabel = title ? `${locationName}, ${title}` : locationName;

  function toggleSelection() {
    if (!isDone) {
      onSelectChange(id, !selected);
    }
  }

  return (
    <div
      className={`list-group-item task-row border-bottom px-3 py-3 ${
        isDone
          ? "task-row-done bg-body-secondary opacity-50"
          : selected
            ? "bg-primary-subtle"
            : isReclean
              ? "bg-warning-subtle"
              : "bg-white"
      }`}
      onClick={toggleSelection}
    >
      <div className="d-flex align-items-center gap-2 gap-sm-2">
        <input
          type="checkbox"
          className="form-check-input mt-0 flex-shrink-0"
          disabled={isDone}
          checked={selected}
          onChange={(event) => onSelectChange(id, event.target.checked)}
          onClick={(event) => event.stopPropagation()}
          aria-label={`${taskLabel} kijelölése`}
        />

        <div className="flex-grow-1 min-w-0">
          <div
            className={`fw-semibold lh-sm text-break ${
              isDone ? "text-decoration-line-through text-body-secondary" : ""
            }`}
          >
            {locationName}
          </div>

          {title && (
            <div className="small text-body-secondary lh-sm mt-1 text-truncate">
              {title}
            </div>
          )}
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          {isReclean && onOpenRecleanNote && (
            <button
              type="button"
              className="btn btn-link text-secondary p-0 lh-1"
              onClick={(event) => {
                event.stopPropagation();
                onOpenRecleanNote(id);
              }}
              aria-label={`${taskLabel} ellenőri megjegyzésének megnyitása`}
              aria-haspopup="dialog"
              title="Ellenőri megjegyzés"
            >
              <i className="bi bi-pencil-square fs-5" aria-hidden="true" />
            </button>
          )}

          <StatusBadge status={status} />
        </div>
      </div>
    </div>
  );
}
