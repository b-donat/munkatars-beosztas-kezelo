import { useEffect, useRef, useState } from "react";

import type { CleaningInspectionTask } from "../../api/cleaningApi";
import InspectionTaskRow from "./InspectionTaskRow";

interface InspectionArea {
  id: number;
  name: string;
  tasks: CleaningInspectionTask[];
}

interface InspectionTaskSectionProps {
  area: InspectionArea;
  selectedTaskIds: number[];
  onSelectChange: (taskId: number, selected: boolean) => void;
  onSelectMultiple: (taskIds: number[], selected: boolean) => void;
  onReclean: (task: CleaningInspectionTask) => void;
}

export default function InspectionTaskSection({
  area,
  selectedTaskIds,
  onSelectChange,
  onSelectMultiple,
  onReclean,
}: InspectionTaskSectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const checkboxRef = useRef<HTMLInputElement>(null);

  const taskIds = area.tasks.map((task) => task.id);

  const selectedCount = taskIds.filter((id) =>
    selectedTaskIds.includes(id),
  ).length;

  const allSelected = taskIds.length > 0 && selectedCount === taskIds.length;

  const someSelected = selectedCount > 0 && selectedCount < taskIds.length;

  useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  return (
    <section className="card border shadow-sm overflow-hidden">
      <div className="card-header task-section-head border-0 d-flex align-items-center justify-content-between px-3 py-1">
        <div className="d-flex align-items-center gap-3">
          <input
            ref={checkboxRef}
            type="checkbox"
            className="form-check-input mt-0"
            checked={allSelected}
            onChange={(event) =>
              onSelectMultiple(taskIds, event.target.checked)
            }
            aria-label={`${area.name} összes feladatának kijelölése`}
          />

          <span className="fw-bold text-white">
            {area.name}
            <span className="fw-normal ms-2">({area.tasks.length})</span>
          </span>
        </div>

        <button
          type="button"
          className="btn border-0 text-white px-2 py-1"
          onClick={() => setIsOpen((current) => !current)}
          aria-expanded={isOpen}
        >
          <i
            className={`bi ${
              isOpen ? "bi-caret-up-fill" : "bi-caret-down-fill"
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {isOpen &&
        area.tasks.map((task) => (
          <InspectionTaskRow
            key={task.id}
            task={task}
            selected={selectedTaskIds.includes(task.id)}
            onSelectChange={onSelectChange}
            onReclean={onReclean}
          />
        ))}
    </section>
  );
}
