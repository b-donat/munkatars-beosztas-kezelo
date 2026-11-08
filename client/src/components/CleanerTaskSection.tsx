import { useEffect, useRef, useState } from "react";
import TaskRow from "./CleanerTaskRow";
import type { Area } from "../types/area";

interface TaskSectionProps {
  area: Area;
  selectedTaskIds: number[];
  onSelectChange: (id: number, selected: boolean) => void;
  onSelectMultiple: (ids: number[], selected: boolean) => void;
  onOpenRecleanNote: (id: number) => void;
}

export default function TaskSection({
  area,
  selectedTaskIds,
  onSelectChange,
  onSelectMultiple,
  onOpenRecleanNote,
}: TaskSectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const sectionCheckboxRef = useRef<HTMLInputElement>(null);

  const selectableTaskIds = area.tasks
    .filter((t) => t.status !== "COMPLETED" && t.status !== "APPROVED")
    .map((t) => t.id);

  const selectedCount = selectableTaskIds.filter((id) =>
    selectedTaskIds.includes(id),
  ).length;

  const allSelected =
    selectableTaskIds.length > 0 && selectedCount === selectableTaskIds.length;

  const someSelected =
    selectedCount > 0 && selectedCount < selectableTaskIds.length;

  useEffect(() => {
    if (sectionCheckboxRef.current) {
      sectionCheckboxRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  return (
    <section className="card border shadow-sm overflow-hidden">
      <div className="card-header task-section-head border-0 d-flex align-items-center justify-content-between p-1">
        <div className="d-flex align-items-center gap-3 min-w-0">
          <input
            type="checkbox"
            ref={sectionCheckboxRef}
            className="form-check-input mt-0 p-2 ms-2"
            checked={allSelected}
            disabled={selectableTaskIds.length === 0}
            onChange={(e) =>
              onSelectMultiple(selectableTaskIds, e.target.checked)
            }
            aria-label={`${area.name} összes kijelölhető feladat kijelölése`}
          />

          <span className="fw-bold text-white text-nowrap">
            {area.name}
            <span className="text-white fw-normal ms-2">
              ({area.tasks.length})
            </span>
          </span>
        </div>
        <div className="w-100">
          <button
            type="button"
            className="btn border-0 ps-5 text-white w-100 text-end"
            onClick={() => setIsOpen((c) => !c)}
            aria-expanded={isOpen}
          >
            <i
              className={`bi ${isOpen ? "bi-caret-up-fill" : "bi-caret-down-fill"}`}
              aria-hidden="true"
            ></i>
          </button>
        </div>
      </div>
      {isOpen &&
        area.tasks.map((task) => (
          <TaskRow
            key={task.id}
            id={task.id}
            name={task.title}
            locationName={task.locationName}
            description={task.description}
            status={task.status}
            selected={selectedTaskIds.includes(task.id)}
            onSelectChange={onSelectChange}
            onOpenRecleanNote={onOpenRecleanNote}
          />
        ))}
    </section>
  );
}
