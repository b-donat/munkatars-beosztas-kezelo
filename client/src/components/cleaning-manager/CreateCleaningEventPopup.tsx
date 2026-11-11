import { useState } from "react";

import {
  createCleaningEvent,
  previewCleaningEvent,
  type CleaningEventPreview,
  type CleaningEventTemplate,
  type CreatedCleaningEvent,
} from "../../api/cleaningEventApi";

import ErrorMessage from "../ErrorMessage";
import Modal from "../common/Modal";

interface CreateCleaningEventPopupProps {
  open: boolean;
  templates: CleaningEventTemplate[];
  onClose: () => void;
  onCreated: (event: CreatedCleaningEvent) => void;
}

function getLocalDate(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;

  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function localDateTimeToIso(date: string, time: string): string | null {
  if (!date || !time) {
    return null;
  }

  const parsedDate = new Date(`${date}T${time}`);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return parsedDate.toISOString();
}

function formatPreviewDateTime(value: string): string {
  return new Intl.DateTimeFormat("hu-HU", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function CreateCleaningEventPopup({
  open,
  templates,
  onClose,
  onCreated,
}: CreateCleaningEventPopupProps) {
  const [eventTemplateId, setEventTemplateId] = useState(
    () => templates[0]?.id ?? 0,
  );

  const [name, setName] = useState("");
  const [eventDate, setEventDate] = useState(getLocalDate);
  const [eventTime, setEventTime] = useState("");

  const [preview, setPreview] = useState<CleaningEventPreview | null>(null);

  const [previewing, setPreviewing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const normalizedName = name.trim();
  const startsAt = localDateTimeToIso(eventDate, eventTime);

  const formValid =
    eventTemplateId > 0 &&
    normalizedName.length > 0 &&
    normalizedName.length <= 150 &&
    startsAt !== null;

  function clearPreview() {
    setPreview(null);
    setErrorMsg("");
  }

  async function handlePreview() {
    if (!formValid || !startsAt || previewing || submitting) {
      return;
    }

    setPreviewing(true);
    setErrorMsg("");

    try {
      const result = await previewCleaningEvent(eventTemplateId, startsAt);

      setPreview(result);
    } catch (error) {
      setPreview(null);

      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Az esemény előnézetének létrehozása sikertelen.",
      );
    } finally {
      setPreviewing(false);
    }
  }

  async function handleCreate() {
    if (!formValid || !startsAt || !preview || previewing || submitting) {
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const createdEvent = await createCleaningEvent({
        eventTemplateId,
        name: normalizedName,
        startsAt,
      });

      onCreated(createdEvent);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Az esemény létrehozása sikertelen.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      id="create-cleaning-event"
      open={open}
      title="Új esemény"
      confirmText="Esemény létrehozása"
      loadingText="Létrehozás..."
      cancelText="Mégse"
      isLoading={submitting}
      confirmDisabled={!formValid || preview === null || previewing}
      onConfirm={() => {
        void handleCreate();
      }}
      onClose={() => {
        if (!submitting && !previewing) {
          onClose();
        }
      }}
    >
      {errorMsg && (
        <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
      )}

      {templates.length === 0 ? (
        <div className="alert alert-warning mb-0" role="alert">
          Az esemény létrehozásához először hozz létre egy eseménysablont.
        </div>
      ) : (
        <>
          <div className="mb-3">
            <div className="col-12">
              <div className="form-floating">
                <select
                  id="cleaning-event-template"
                  className="form-select"
                  value={eventTemplateId}
                  disabled={previewing || submitting}
                  onChange={(event) => {
                    setEventTemplateId(Number(event.target.value));
                    clearPreview();
                  }}
                >
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>

                <label htmlFor="create-cleaning-routine-cleaner">
                  Eseménysablon
                </label>
              </div>
            </div>
          </div>

          <div className="mb-3">
            <div className="form-floating">
              <input
                id="cleaning-event-name"
                type="text"
                className="form-control"
                value={name}
                maxLength={150}
                disabled={previewing || submitting}
                placeholder="Például: ETO FC Győr - Paks"
                onChange={(event) => {
                  setName(event.target.value);
                  clearPreview();
                }}
              />

              <label htmlFor="create-cleaning-routine-cleaner">
                Esemény neve
              </label>
            </div>
          </div>
          <div className="row g-2 mb-3">
            <div className="col-12 col-sm-6">
              <div className="form-floating">
                <input
                  id="cleaning-event-date"
                  type="date"
                  className="form-control"
                  value={eventDate}
                  disabled={previewing || submitting}
                  onChange={(event) => {
                    setEventDate(event.target.value);
                    clearPreview();
                  }}
                />
                <label htmlFor="create-cleaning-routine-cleaner">
                  Esemény dátuma
                </label>
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <div className="form-floating">
                <input
                  id="cleaning-event-time"
                  type="time"
                  className="form-control"
                  value={eventTime}
                  disabled={previewing || submitting}
                  onChange={(event) => {
                    setEventTime(event.target.value);
                    clearPreview();
                  }}
                />
                <label htmlFor="create-cleaning-routine-cleaner">
                  Esemény ideje
                </label>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary w-100"
            disabled={!formValid || previewing || submitting}
            onClick={() => {
              void handlePreview();
            }}
          >
            {previewing ? (
              <span
                className="spinner-border spinner-border-sm me-2"
                aria-hidden="true"
              />
            ) : (
              <i className="bi bi-eye me-2" aria-hidden="true" />
            )}
            Feladatok előnézete
          </button>

          {preview && (
            <div className="mt-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <h3 className="h6 fw-bold mb-0">Létrehozandó feladatok</h3>

                <span className="small text-body-secondary">
                  {preview.tasks.length} feladat
                </span>
              </div>

              <div className="list-group">
                {preview.tasks.map((task) => (
                  <div
                    key={task.eventTaskTemplateId}
                    className="list-group-item"
                  >
                    <div className="fw-semibold">{task.title}</div>

                    <div className="small text-body-secondary">
                      {task.location.area.name}
                      {" · "}
                      {task.location.roomNumber
                        ? `${task.location.roomNumber} - ${task.location.name}`
                        : task.location.name}
                    </div>

                    <div className="d-flex flex-wrap gap-2 justify-content-between mt-1 small">
                      <span>
                        <i className="bi bi-clock me-1" aria-hidden="true" />
                        {formatPreviewDateTime(task.scheduledAt)}
                      </span>

                      <span>
                        <i className="bi bi-person me-1" aria-hidden="true" />
                        {task.cleaner
                          ? `${task.cleaner.lastName} ${task.cleaner.firstName}`
                          : "Bárki elvállalhatja"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
