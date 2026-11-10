import type { CleaningInspectionTask } from "../../api/cleaningApi";

interface InspectionTaskRowProps {
  task: CleaningInspectionTask;
  selected: boolean;
  onSelectChange: (taskId: number, selected: boolean) => void;
  onReclean: (task: CleaningInspectionTask) => void;
}

export default function InspectionTaskRow({
  task,
  selected,
  onSelectChange,
  onReclean,
}: InspectionTaskRowProps) {
  const taskLabel = task.title
    ? `${task.locationName}, ${task.title}`
    : task.locationName;

  const cleanerName = task.cleaner
    ? `${task.cleaner.lastName} ${task.cleaner.firstName}`
    : "Nincs hozzárendelve";

  return (
    <div
      className={`list-group-item border-0 border-bottom border-secondary-subtle px-3 py-2 ${
        selected ? "bg-primary-subtle" : "bg-white"
      }`}
      onClick={() => onSelectChange(task.id, !selected)}
    >
      <div className="row g-2 align-items-center">
        <div className="col-auto d-flex align-items-center justify-content-center pe-1 pe-md-3">
          <input
            type="checkbox"
            className="form-check-input m-0"
            checked={selected}
            onChange={(event) => onSelectChange(task.id, event.target.checked)}
            onClick={(event) => event.stopPropagation()}
            aria-label={`${taskLabel} kijelölése`}
          />
        </div>

        <div className="col col-md-4 min-w-0">
          <div className="fw-semibold text-truncate">{task.locationName}</div>

          {task.title && (
            <div className="small text-body-secondary text-truncate mt-1 d-md-none">
              {task.title}
            </div>
          )}

          <div className="small text-body-secondary text-truncate mt-1 d-md-none">
            <i className="bi bi-person me-1" aria-hidden="true" />

            <span className="visually-hidden">Takarító: </span>

            {cleanerName}
          </div>
        </div>

        <div className="col-md-2 d-none d-md-block min-w-0">
          <span className="small text-body-secondary text-truncate d-block">
            {task.title || "–"}
          </span>
        </div>

        <div className="col-md-3 d-none d-md-block min-w-0">
          <span className="small text-body-secondary text-truncate d-block">
            <i className="bi bi-person me-1" aria-hidden="true" />

            <span className="visually-hidden">Takarító: </span>

            {cleanerName}
          </span>
        </div>

        <div className="col-auto col-md d-flex align-items-center justify-content-end">
          <button
            type="button"
            className="btn btn-sm btn-outline-eto-gold d-inline-flex align-items-center justify-content-center gap-2 text-nowrap fw-semibold"
            onClick={(event) => {
              event.stopPropagation();
              onReclean(task);
            }}
            aria-label={`${taskLabel} visszaküldése újratakarításra`}
            title="Újratakarítás"
          >
            <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />

            <span className="d-none d-lg-inline">Újratakarítás</span>
          </button>
        </div>
      </div>
    </div>
  );
}
