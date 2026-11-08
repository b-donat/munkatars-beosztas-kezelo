import type { CleaningTaskStatus } from "../types/status";
import StatusBadge from "./StatusBadge";

interface TaskRowProps {
  id: number;
  title: string | null;
  locationName: string;
  status: CleaningTaskStatus;
  isGlobal: boolean;
  claiming: boolean;
  selected: boolean;
  onSelectChange: (id: number, selected: boolean) => void;
  onClaim: (id: number) => void;
  onOpenRecleanNote?: (id: number) => void;
}

export default function TaskRow({
  id,
  title,
  locationName,
  status,
  isGlobal,
  claiming,
  selected,
  onSelectChange,
  onClaim,
  onOpenRecleanNote,
}: TaskRowProps) {
  const isDone = status === "COMPLETED" || status === "APPROVED";
  const isReclean = status === "RECLEAN";

  const taskLabel = title ? `${locationName}, ${title}` : locationName;

  function toggleSelection() {
    if (!isDone && !isGlobal) {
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
      <div className="d-flex align-items-center gap-2">
        {isGlobal ? (
          <span
            className="task-row-unclaimed-checkbox flex-shrink-0"
            aria-hidden="true"
          />
        ) : (
          <input
            type="checkbox"
            className="form-check-input mt-0 flex-shrink-0"
            disabled={isDone}
            checked={selected}
            onChange={(event) => onSelectChange(id, event.target.checked)}
            onClick={(event) => event.stopPropagation()}
            aria-label={`${taskLabel} kijelölése`}
          />
        )}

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
          {isGlobal ? (
            <button
              type="button"
              className="btn btn-sm btn-primary claim-task-icon-button d-inline-flex align-items-center justify-content-center flex-shrink-0"
              disabled={claiming}
              onClick={(event) => {
                event.stopPropagation();
                onClaim(id);
              }}
              aria-label={`${taskLabel} elvállalása`}
              title="Elvállalom"
            >
              {claiming ? (
                <span
                  className="spinner-border spinner-border-sm"
                  aria-hidden="true"
                />
              ) : (
                <i className="bi bi-person-add" aria-hidden="true" />
              )}
            </button>
          ) : (
            <>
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}
