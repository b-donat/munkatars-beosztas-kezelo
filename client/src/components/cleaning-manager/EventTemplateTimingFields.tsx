import {
  getMaximumOffset,
  type EditableTemplateTask,
  type OffsetDirection,
  type OffsetUnit,
} from "../../utils/eventTemplateForm.utils";

interface EventTemplateTimingFieldsProps {
  task: EditableTemplateTask;
  disabled: boolean;
  onChange: (changes: Partial<EditableTemplateTask>) => void;
}

export default function EventTemplateTimingFields({
  task,
  disabled,
  onChange,
}: EventTemplateTimingFieldsProps) {
  const offsetAmountId = `event-template-offset-${task.localId}`;

  return (
    <>
      <div className="col-12">
        <div className="row g-2">
          <div className="col-12 col-sm-3">
            <div className="form-floating">
              <input
                id={offsetAmountId}
                type="number"
                className="form-control"
                min={0}
                max={getMaximumOffset(task.offsetUnit, task.offsetDirection)}
                step={1}
                value={task.offsetAmount}
                disabled={disabled || task.offsetDirection === "AT"}
                aria-label="Időzítés mennyisége"
                onChange={(event) =>
                  onChange({
                    offsetAmount: event.target.value,
                  })
                }
              />

              <label htmlFor={offsetAmountId}>Időzítés</label>
            </div>
          </div>

          <div className="col-6 col-sm-4">
            <div className="form-floating">
              <select
                className="form-select"
                value={task.offsetUnit}
                disabled={disabled || task.offsetDirection === "AT"}
                aria-label="Időzítés mértékegysége"
                onChange={(event) =>
                  onChange({
                    offsetUnit: event.target.value as OffsetUnit,
                  })
                }
              >
                <option value="MINUTES">Perc</option>
                <option value="HOURS">Óra</option>
              </select>
              <label>Óra / Perc</label>
            </div>
          </div>

          <div className="col-6 col-sm-5">
            <div className="form-floating">
              <select
                className="form-select"
                value={task.offsetDirection}
                disabled={disabled}
                aria-label="Időzítés iránya"
                onChange={(event) => {
                  const direction = event.target.value as OffsetDirection;

                  onChange({
                    offsetDirection: direction,
                    ...(direction === "AT"
                      ? {
                          offsetAmount: "0",
                          offsetUnit: "MINUTES",
                        }
                      : task.offsetDirection === "AT"
                        ? {
                            offsetAmount: "1",
                            offsetUnit: "HOURS",
                          }
                        : {}),
                  });
                }}
              >
                <option value="BEFORE">előtte</option>
                <option value="AT">kezdetekor</option>
                <option value="AFTER">utána</option>
              </select>
              <label>Időponthoz képest</label>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
