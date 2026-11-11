import type { CleaningCleanerOption } from "../../api/cleaningApi";
import EventTemplateTimingFields from "./EventTemplateTimingFields";

import type {
  EditableTemplateTask,
  EventTemplateLocationOption,
} from "../../utils/eventTemplateForm.utils";

interface EventTemplateTaskEditorProps {
  task: EditableTemplateTask;
  index: number;
  taskCount: number;
  locations: EventTemplateLocationOption[];
  cleaners: CleaningCleanerOption[];
  disabled: boolean;
  onChange: (changes: Partial<EditableTemplateTask>) => void;
  onRemove: () => void;
}

export default function EventTemplateTaskEditor({
  task,
  index,
  taskCount,
  locations,
  cleaners,
  disabled,
  onChange,
  onRemove,
}: EventTemplateTaskEditorProps) {
  const headingId = `event-template-task-heading-${task.localId}`;
  const titleId = `event-template-task-title-${task.localId}`;
  const locationId = `event-template-location-${task.localId}`;
  const cleanerId = `event-template-cleaner-${task.localId}`;

  return (
    <section className="border rounded p-3" aria-labelledby={headingId}>
      <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
        <h4 id={headingId} className="h6 fw-semibold mb-0">
          {index + 1}. feladat
        </h4>

        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          disabled={disabled || taskCount === 1}
          aria-label={`${index + 1}. feladat eltávolítása`}
          title="Feladat eltávolítása"
          onClick={onRemove}
        >
          <i className="bi bi-trash" aria-hidden="true" />
        </button>
      </div>

      <div className="col-12 g-2 mb-3">
        <div className="form-floating">
          <input
            id={titleId}
            type="text"
            className="form-control"
            value={task.title}
            maxLength={100}
            disabled={disabled}
            placeholder="Például: VIP takarítás"
            onChange={(event) =>
              onChange({
                title: event.target.value,
              })
            }
          />
          <label htmlFor={titleId}>Feladat megnevezése</label>
        </div>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-12 col-sm-6">
          <div className="form-floating">
            <select
              id={locationId}
              className="form-select"
              value={task.locationId}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  locationId: Number(event.target.value),
                })
              }
            >
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.areaName} · {location.name}
                </option>
              ))}
            </select>

            <label htmlFor={locationId}>Helyszín</label>
          </div>
        </div>
        <div className="col-12 col-sm-6">
          <div className="form-floating">
            <select
              id={cleanerId}
              className="form-select"
              value={task.cleanerId ?? ""}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  cleanerId:
                    event.target.value === ""
                      ? null
                      : Number(event.target.value),
                })
              }
            >
              <option value="">Bárki elvállalhatja</option>

              {cleaners.map((cleaner) => (
                <option key={cleaner.id} value={cleaner.id}>
                  {cleaner.lastName} {cleaner.firstName}
                </option>
              ))}
            </select>

            <label htmlFor={locationId}>Takarító</label>
          </div>
        </div>
      </div>

      <EventTemplateTimingFields
        task={task}
        disabled={disabled}
        onChange={onChange}
      />
    </section>
  );
}
