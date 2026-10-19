import { useState } from "react";
import TaskRow from "./TaskRow";
import type { Area } from "../types/area";

interface TaskSectionProps {
  area: Area;
  selectedTaskIds: number[];
  onSelectChange: (id: number, selected: boolean) => void;
}

export default function TaskSection({
  area,
  selectedTaskIds,
  onSelectChange,
}: TaskSectionProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <section className="card border shadow-sm overflow-hidden">
      <button
        type="button"
        className="card-header border-0 px-3 py-3 d-flex align-items-center justify-content-between text-start"
        onClick={() => setIsOpen((c) => !c)}
        aria-expanded={isOpen}
      >
        <span className="fw-bold">
          {area.name}
          <span className="text-secondary fw-normal ms-2">
            ({area.tasks.length})
          </span>
        </span>
        <i
          className={`bi ${isOpen ? "bi-chevron-up" : "bi-chevron-down"}`}
          aria-hidden="true"
        ></i>
      </button>
      {isOpen && (
        <>
          <div className="d-none d-md-flex align-items-center px-3 py-2 border-bottom text-secondary fw-semibold">
            <div className="flex-grow-1 ms-5">HELYISÉG</div>
            <div className="me-3">ÁLLAPOT</div>
          </div>
          {area.tasks.map((t) => (
            <TaskRow
              key={t.id}
              id={t.id}
              name={t.name}
              areaName={area.name}
              status={t.status}
              selected={selectedTaskIds.includes(t.id)}
              onSelectChange={onSelectChange}
            />
          ))}
        </>
      )}
    </section>
  );
}
