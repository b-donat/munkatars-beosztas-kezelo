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

  return (
    <div
      className={`list-group-item border-0 border-bottom border-secondary-subtle px-3 py-2 ${
        selected ? "bg-primary-subtle" : "bg-white"
      }`}
      onClick={() => onSelectChange(task.id, !selected)}
    >
      <div className="row g-2 align-items-center">
        <div className="col-auto">
          <input
            type="checkbox"
            className="form-check-input mt-0"
            checked={selected}
            onChange={(event) => onSelectChange(task.id, event.target.checked)}
            onClick={(event) => event.stopPropagation()}
            aria-label={`${taskLabel} kijelölése`}
          />
        </div>

        <div className="col min-w-0">
          <div className="fw-semibold text-break">{task.locationName}</div>

          {task.title && (
            <div className="small text-body-secondary text-truncate">
              {task.title}
            </div>
          )}
        </div>

        <div className="col-md-3 d-none d-md-block min-w-0">
          <span className="small text-body-secondary text-truncate d-block">
            {task.cleaner
              ? `${task.cleaner.lastName} ${task.cleaner.firstName}`
              : "Nincs hozzárendelve"}
          </span>
        </div>

        <div className="col-auto">
          <button
            type="button"
            className="btn btn-sm btn-outline-eto-gold d-inline-flex align-items-center justify-content-center gap-2 text-nowrap fw-semibold"
            onClick={(event) => {
              event.stopPropagation();
              onReclean(task);
            }}
            aria-label={`${taskLabel} visszaküldése újratakarításra`}
          >
            <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />

            <span className="d-none d-md-inline">Újratakarítás</span>
          </button>
        </div>
      </div>
    </div>
  );
}
