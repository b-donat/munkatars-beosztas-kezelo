import type { CleaningTaskStatus } from "../types/status";
import StatusBadge from "./StatusBadge";

interface TaskRowProps {
  id: number;
  name: string;
  areaName: string;
  status: CleaningTaskStatus;
  selected: boolean;
  onSelectChange: (id: number, selected: boolean) => void;
  onOpenRecleanNote?: (id: number) => void;
}

export default function TaskRow({
  id,
  name,
  areaName,
  status,
  selected,
  onSelectChange,
  onOpenRecleanNote,
}: TaskRowProps) {
  const isDone = status === "COMPLETED" || status === "APPROVED";
  const isReclean = status === "RECLEAN";

  function toggleSelection() {
    if (!isDone) {
      onSelectChange(id, !selected);
    }
  }

  return (
    <div
      className={`list-group-item task-row border-2 border-bottom px-3 py-2 ${
        isDone
          ? "task-row-done bg-body-secondary opacity-50"
          : selected
            ? "bg-primary-subtle"
            : isReclean
              ? "bg-warning-subtle"
              : "bg-white"
      }`}
      onClick={toggleSelection}
      onKeyDown={(e) => {
        if (!isDone && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          toggleSelection();
        }
      }}
      role={isDone ? undefined : "checkbox"}
      aria-checked={isDone ? undefined : selected}
      aria-disabled={isDone}
      tabIndex={isDone ? -1 : 0}
    >
      <div className="d-flex align-items-center gap-3">
        <input
          type="checkbox"
          className="form-check-input mt-0 flex-shrink-0"
          disabled={isDone}
          checked={selected}
          onChange={(e) => onSelectChange(id, e.target.checked)}
          onClick={(e) => e.stopPropagation()}
          aria-label={`${name} kijelölése`}
        />

        <div className="flex-grow-1 min-w-0">
          <div
            className={`fw-semibold text-break ${
              isDone ? "text-decoration-line-through text-body-secondary" : ""
            }`}
          >
            {name}
          </div>
          <div className="small text-body-secondary h5">
            {areaName}
            {/*Felugró megjegyzés ablak, Újratakarítandó státusz esetén*/}
            {isReclean && onOpenRecleanNote && (
              <span
                className="text-secondary m-1 p-1"
                onClick={(event) => {
                  event.stopPropagation();
                  onOpenRecleanNote(id);
                }}
              >
                <i className="bi bi-pencil-square"></i>
              </span>
            )}
          </div>
        </div>
        <StatusBadge status={status} fixedWidth />
      </div>
    </div>
  );
}
