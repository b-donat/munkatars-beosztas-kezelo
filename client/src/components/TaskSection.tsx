import { useEffect, useRef, useState } from "react";
import TaskRow from "./TaskRow";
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
      <div className="card-header bg-primary-subtle border-0 px-3 py-2 d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-2 min-w-0">
          <input
            type="checkbox"
            ref={sectionCheckboxRef}
            className="form-check-input mt-0 flex-shrink-0"
            checked={allSelected}
            disabled={selectableTaskIds.length === 0}
            onChange={(e) =>
              onSelectMultiple(selectableTaskIds, e.target.checked)
            }
            aria-label={`${area.name} összes kijelölhető feladat kijelölése`}
          />

          <span className="fw-bold">
            {area.name}
            <span className="text-body-secondary fw-normal ms-2">
              ({area.tasks.length})
            </span>
          </span>
        </div>
        <button
          type="button"
          className="btn border-0 p-1 d-flex align-items-center justify-content-center"
          onClick={() => setIsOpen((c) => !c)}
          aria-expanded={isOpen}
        >
          <i
            className={`bi ${isOpen ? "bi-chevron-up" : "bi-chevron-down"}`}
            aria-hidden="true"
          ></i>
        </button>
      </div>
      {isOpen && (
        <>
          {/*<div className="d-none d-md-flex align-items-center px-3 py-2 border-bottom text-secondary fw-semibold">
            <div className="flex-grow-1">Helyiség</div>
            <div className="me-3">Állapot</div>
          </div>*/}
          {area.tasks.map((t) => (
            <TaskRow
              key={t.id}
              id={t.id}
              name={t.name}
              areaName={area.name}
              status={t.status}
              selected={selectedTaskIds.includes(t.id)}
              onSelectChange={onSelectChange}
              onOpenRecleanNote={onOpenRecleanNote}
            />
          ))}
        </>
      )}
    </section>
  );
}
