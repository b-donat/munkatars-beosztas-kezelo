import type { RoutineCleaningTask } from "../../api/cleaningApi";

interface CleaningRoutineRowProps {
  routine: RoutineCleaningTask;
  schedule: string;
  onEdit: (routine: RoutineCleaningTask) => void;
}

export default function CleaningRoutineRow({
  routine,
  schedule,
  onEdit,
}: CleaningRoutineRowProps) {
  return (
    <div
      className={`list-group-item task-row border-bottom border-secondary-subtle px-3 py-2 ${
        routine.isActive ? "bg-white" : "bg-body-tertiary"
      }`}
    >
      <div className="row g-2 align-items-center">
        <div className="col-12 col-md-5 min-w-0">
          <div className="fw-semibold lh-sm text-break">
            {routine.location.roomNumber
              ? `${routine.location.roomNumber} - ${routine.location.name}`
              : routine.location.name}
          </div>

          <div className="small text-body-secondary lh-sm mt-1 d-md-none">
            {routine.title || schedule}

            {routine.title && <span> · {schedule}</span>}

            <span>
              {" - "}
              {routine.cleaningTime ?? "Nincs időpont"}
            </span>
          </div>
        </div>

        {/* Széles kijelzőn ez jelenik meg */}
        <div className="col-md-2 d-none d-md-block min-w-0">
          <span className="small text-body-secondary text-truncate d-block">
            {routine.title || schedule}
          </span>

          {routine.title && (
            <span className="small text-body-secondary text-truncate d-block">
              {schedule}
              {routine.cleaningTime ? ` · ${routine.cleaningTime}` : ""}
            </span>
          )}

          {!routine.title && routine.cleaningTime && (
            <span className="small text-body-secondary d-block">
              {routine.cleaningTime}
            </span>
          )}
        </div>

        {/* Széles kijelzőn ez jelenik meg */}
        <div className="col-md-3 d-none d-md-block min-w-0">
          {routine.cleaner ? (
            <span className="small text-body-secondary text-truncate d-block">
              {routine.cleaner.lastName} {routine.cleaner.firstName}
            </span>
          ) : (
            <span className="small text-warning-emphasis">
              <i className="bi bi-people me-1" aria-hidden="true" />
              Bárki elvállalhatja
            </span>
          )}
        </div>

        {/* Mobilon ez jelenik meg */}
        <div className="col-8 d-md-none min-w-0">
          {routine.cleaner ? (
            <span className="small text-body-secondary text-truncate d-block">
              {routine.cleaner.lastName} {routine.cleaner.firstName}
            </span>
          ) : (
            <span className="small text-warning-emphasis">
              <i className="bi bi-people me-1" aria-hidden="true" />
              Bárki elvállalhatja
            </span>
          )}
        </div>

        <div className="col-3 col-md-1 d-flex justify-content-end">
          <span
            className={
              routine.isActive
                ? "badge bg-success-subtle text-success-emphasis text-nowrap"
                : "badge bg-secondary-subtle text-secondary-emphasis text-nowrap"
            }
          >
            {routine.isActive ? "Aktív" : "Inaktív"}
          </span>
        </div>

        <div className="col-1 d-flex justify-content-end">
          <button
            type="button"
            className="btn btn-sm btn-link text-secondary p-1 lh-1"
            onClick={() => onEdit(routine)}
            aria-label={`${routine.location.name} rutin szerkesztése`}
            title="Rutin szerkesztése"
          >
            <i className="bi bi-pencil-square fs-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
