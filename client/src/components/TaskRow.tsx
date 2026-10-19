import type { CleaningTaskStatus } from "../types/status";
import StatusBadge from "./StatusBadge";

interface TaskRowProps {
  id: number;
  name: string;
  areaName: string;
  status: CleaningTaskStatus;
  selected: boolean;
  onSelectChange: (id: number, selected: boolean) => void;
}

export default function TaskRow({
  id,
  name,
  areaName,
  status,
  selected,
  onSelectChange,
}: TaskRowProps) {
  const isDone = status === "COMPLETED" || status === "APPROVED";
  const isReclean = status === "RECLEAN";

  const interactionClass = !isDone && !selected ? "list-group-item-action" : "";

  function toggleSelection() {
    if (!isDone) {
      onSelectChange(id, !selected);
    }
  }

  return (
    <div
      className={`list-group-item ${interactionClass} border-bottom px-3 py-2 ${
        isDone
          ? "bg-body-secondary opacity-75"
          : selected
            ? "bg-primary-subtle"
            : isReclean
              ? "bg-danger-subtle"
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
          onChange={toggleSelection}
          onClick={(e) => e.stopPropagation()}
          aria-label={`${name} kijelölése`}
        />

        <div className="flex-grow-1 min-w-0">
          <div
            className={`fw-semibold text-break ${
              isDone ? "text-decoration-line-through" : ""
            }`}
          >
            {name}
          </div>
          <div className="small text-secondary">{areaName}</div>
        </div>
        <StatusBadge status={status} />
      </div>
    </div>
  );
}
