import FormLabel from "../FormLabel";

import {
  getMaximumOffset,
  type EditableTemplateTask,
  type OffsetDirection,
  type OffsetUnit,
} from "./eventTemplateForm.utils";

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
      <FormLabel htmlFor={offsetAmountId} required>
        Időzítés
      </FormLabel>

      <div className="row g-2">
        <div className="col-12 col-sm-4">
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
        </div>

        <div className="col-6 col-sm-4">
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
            <option value="MINUTES">perc</option>
            <option value="HOURS">óra</option>
          </select>
        </div>

        <div className="col-6 col-sm-4">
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
            <option value="BEFORE">az esemény előtt</option>
            <option value="AT">az esemény kezdetekor</option>
            <option value="AFTER">az esemény után</option>
          </select>
        </div>
      </div>

      <div className="small text-body-secondary mt-2">
        {task.offsetDirection === "AT"
          ? "A feladat az esemény kezdetére lesz időzítve."
          : "A feladat időpontja az esemény kezdési időpontjához képest kerül kiszámításra."}
      </div>
    </>
  );
}
