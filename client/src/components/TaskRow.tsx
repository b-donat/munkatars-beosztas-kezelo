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

  return (
    <div
      className={`border-bottom px-3 py-2 ${
        isDone ? "bg-body-secondary opacity-75" : "bg-white"
      }`}
    >
      <div className="d-flex align-tems-center gap-3 flex-wrap">
        <input
          type="checkbox"
          className="form-check-input mt-0 flex-shrink-0"
          disabled={isDone}
          checked={selected}
          onChange={(e) => onSelectChange(id, e.target.checked)}
          aria-label={`${name} kijelölés`}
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
