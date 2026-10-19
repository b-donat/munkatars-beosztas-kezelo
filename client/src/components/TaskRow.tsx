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
  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body p-3">
        <div className="mt-0 flex-shrink-0">
          <input
            type="checkbox"
            className="form-check-input mt-0 flex-shrink-0"
            checked={selected}
            onChange={(e) => onSelectChange(id, e.target.checked)}
            aria-label={`${name} kijelölés`}
          />

          <div className="flex-grow-1 min-w-0">
            <div className="fw-semibold text-break">{name}</div>
            <div className="small text-secondary">{areaName}</div>
          </div>
          <StatusBadge status={status} />
        </div>
      </div>
    </div>
  );
}
