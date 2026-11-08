import type { ManagerCleaningTask } from "../../api/cleaningApi";

import StatusBadge from "../StatusBadge";

interface ManagerCleaningTaskRowProps {
  task: ManagerCleaningTask;
}

export default function ManagerCleaningTaskRow({
  task,
}: ManagerCleaningTaskRowProps) {
  return (
    <div
      className={`list-group-item task-row border-bottom px-3 py-3 ${
        task.isGlobal ? "bg-warning-subtle" : "bg-white"
      }`}
    >
      <div className="row g-2 align-items-center">
        <div className="col-12 col-md-5 min-w-0">
          <div className="fw-semibold lh-sm text-break">
            {task.locationName}
          </div>

          {task.title && (
            <div className="small text-body-secondary lh-sm mt-1 text-truncate d-md-none">
              {task.title}
            </div>
          )}
        </div>

        <div className="col-md-2 d-none d-md-block min-w-0">
          <span className="small text-body-secondary text-truncate d-block">
            {task.title || "–"}
          </span>
        </div>

        <div className="col-md-3 d-none d-md-block min-w-0">
          {task.cleaner ? (
            <span className="small text-body-secondary text-truncate d-block">
              {task.cleaner.lastName} {task.cleaner.firstName}
            </span>
          ) : (
            <span className="small text-warning-emphasis">
              <i className="bi bi-people me-1" aria-hidden="true" />
              Szabad feladat
            </span>
          )}
        </div>

        <div className="col-8 d-md-none min-w-0">
          {task.cleaner ? (
            <span className="small text-body-secondary text-truncate d-block">
              {task.cleaner.lastName} {task.cleaner.firstName}
            </span>
          ) : (
            <span className="small text-warning-emphasis">
              <i className="bi bi-people me-1" aria-hidden="true" />
              Szabad feladat
            </span>
          )}
        </div>

        <div className="col-4 col-md-2 d-flex justify-content-end">
          <StatusBadge status={task.status} />
        </div>
      </div>
    </div>
  );
}
