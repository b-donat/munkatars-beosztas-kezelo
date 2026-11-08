import { useState } from "react";

import type { ManagerCleaningTaskArea } from "../../utils/cleaningTask.utils";

import ManagerCleaningTaskRow from "./ManagerCleaningTaskRow";
import type { ManagerCleaningTask } from "../../api/cleaningApi";

interface ManagerCleaningTaskSectionProps {
  area: ManagerCleaningTaskArea;
  onEdit: (task: ManagerCleaningTask) => void;
}

export default function ManagerCleaningTaskSection({
  area,
  onEdit,
}: ManagerCleaningTaskSectionProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <section className="card border shadow-sm overflow-hidden">
      <div className="card-header task-section-head border-0 d-flex align-items-center justify-content-between px-3 py-1">
        <span className="fw-bold text-white text-nowrap">
          {area.name}
          <span className="fw-normal ms-2">({area.tasks.length})</span>
        </span>

        <button
          type="button"
          className="btn border-0 text-white p-2"
          onClick={() => setIsOpen((current) => !current)}
          aria-expanded={isOpen}
          aria-label={
            isOpen ? `${area.name} összecsukása` : `${area.name} kibontása`
          }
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
          <ManagerCleaningTaskRow key={task.id} task={task} onEdit={onEdit} />
        ))}
    </section>
  );
}
