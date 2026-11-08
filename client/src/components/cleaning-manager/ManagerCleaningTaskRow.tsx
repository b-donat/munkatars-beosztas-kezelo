import type { ManagerCleaningTask } from "../../api/cleaningApi";

import StatusBadge from "../StatusBadge";

interface ManagerCleaningTaskRowProps {
  task: ManagerCleaningTask;
  onEdit: (task: ManagerCleaningTask) => void;
}

export default function ManagerCleaningTaskRow({
  task,
  onEdit,
}: ManagerCleaningTaskRowProps) {
  return (
    <div
      className={`list-group-item task-row border-bottom border-secondary-subtle px-3 py-2 ${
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

        <div className="col-3 col-md-1 d-flex justify-content-end">
          <StatusBadge status={task.status} />
        </div>

        <div className="col-1 d-flex justify-content-end">
          <button
            type="button"
            className="btn btn-sm btn-link text-secondary p-1 lh-1"
            onClick={() => onEdit(task)}
            aria-label={`${task.locationName} részleteinek megnyitása`}
            title={
              task.status === "PENDING" || task.status === "RECLEAN"
                ? "Részletek és szerkesztés"
                : "Részletek"
            }
          >
            <i
              className={`bi ${
                task.status === "PENDING" || task.status === "RECLEAN"
                  ? "bi-pencil-square"
                  : "bi-eye"
              } fs-5`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
