import { useEffect, useState } from "react";

import {
  createCleaningEventTemplate,
  type CleaningEventTemplate,
} from "../../api/cleaningEventApi";

import {
  getCleaningCleaners,
  getCleaningLocations,
  type CleaningCleanerOption,
} from "../../api/cleaningApi";

import ErrorMessage from "../ErrorMessage";
import FormLabel from "../FormLabel";
import Modal from "../common/Modal";

import EventTemplateTaskEditor from "./EventTemplateTaskEditor";

import {
  createEmptyTemplateTask,
  normalizeTemplateTasks,
  type EditableTemplateTask,
  type EventTemplateLocationOption,
} from "./eventTemplateForm.utils";

interface CreateCleaningEventTemplatePopupProps {
  open: boolean;
  onClose: () => void;
  onCreated: (template: CleaningEventTemplate) => void;
}

export default function CreateCleaningEventTemplatePopup({
  open,
  onClose,
  onCreated,
}: CreateCleaningEventTemplatePopupProps) {
  const [name, setName] = useState("");

  const [tasks, setTasks] = useState<EditableTemplateTask[]>([
    createEmptyTemplateTask(),
  ]);

  const [locations, setLocations] = useState<EventTemplateLocationOption[]>([]);

  const [cleaners, setCleaners] = useState<CleaningCleanerOption[]>([]);

  const [loadingOptions, setLoadingOptions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!open) {
      return;
    }

    let active = true;

    async function loadOptions() {
      setLoadingOptions(true);
      setErrorMsg("");

      try {
        const [loadedLocations, loadedCleaners] = await Promise.all([
          getCleaningLocations(),
          getCleaningCleaners(),
        ]);

        if (!active) {
          return;
        }

        const normalizedLocations: EventTemplateLocationOption[] =
          loadedLocations.flatMap((area) =>
            area.locations.map((location) => ({
              id: location.id,
              name: location.name,
              areaName: area.name,
            })),
          );

        const firstLocationId = normalizedLocations[0]?.id ?? 0;

        setLocations(normalizedLocations);
        setCleaners(loadedCleaners);

        setName("");
        setTasks([createEmptyTemplateTask(firstLocationId)]);
      } catch (error) {
        if (active) {
          setErrorMsg(
            error instanceof Error
              ? error.message
              : "Az űrlap adatainak betöltése sikertelen.",
          );
        }
      } finally {
        if (active) {
          setLoadingOptions(false);
        }
      }
    }

    void loadOptions();

    return () => {
      active = false;
    };
  }, [open]);

  function updateTask(localId: string, changes: Partial<EditableTemplateTask>) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.localId === localId
          ? {
              ...task,
              ...changes,
            }
          : task,
      ),
    );
  }

  function addTask() {
    if (tasks.length >= 100) {
      return;
    }

    setTasks((currentTasks) => [
      ...currentTasks,
      createEmptyTemplateTask(locations[0]?.id ?? 0),
    ]);
  }

  function removeTask(localId: string) {
    setTasks((currentTasks) => {
      if (currentTasks.length <= 1) {
        return currentTasks;
      }

      return currentTasks.filter((task) => task.localId !== localId);
    });
  }

  const normalizedName = name.trim();
  const normalizedTasks = normalizeTemplateTasks(tasks);

  const formValid =
    normalizedName.length > 0 &&
    normalizedName.length <= 100 &&
    tasks.length > 0 &&
    tasks.length <= 100 &&
    locations.length > 0 &&
    normalizedTasks !== null;

  async function handleCreate() {
    if (
      submitting ||
      loadingOptions ||
      !formValid ||
      normalizedTasks === null
    ) {
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const createdTemplate = await createCleaningEventTemplate({
        name: normalizedName,
        tasks: normalizedTasks,
      });

      onCreated(createdTemplate);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Az eseménysablon létrehozása sikertelen.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    if (submitting) {
      return;
    }

    setErrorMsg("");
    onClose();
  }

  return (
    <Modal
      id="create-cleaning-event-template"
      open={open}
      title="Új eseménysablon"
      confirmText="Sablon létrehozása"
      loadingText="Létrehozás..."
      cancelText="Mégse"
      isLoading={submitting}
      confirmDisabled={loadingOptions || !formValid}
      onConfirm={() => {
        void handleCreate();
      }}
      onClose={handleClose}
    >
      {errorMsg && (
        <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
      )}

      {loadingOptions ? (
        <div className="text-center py-4">
          <div
            className="spinner-border text-primary"
            role="status"
            aria-label="Űrlap betöltése"
          />
        </div>
      ) : locations.length === 0 ? (
        <div className="alert alert-warning mb-0" role="alert">
          Nincs elérhető aktív helyszín. A sablon létrehozásához legalább egy
          aktív helyszín szükséges.
        </div>
      ) : (
        <>
          <div className="mb-3">
            <FormLabel htmlFor="event-template-name" required>
              Sablon neve
            </FormLabel>

            <input
              id="event-template-name"
              type="text"
              className="form-control"
              value={name}
              maxLength={100}
              disabled={submitting}
              placeholder="Például: Labdarúgó-mérkőzés előtt"
              autoFocus
              onChange={(event) => {
                setName(event.target.value);
                setErrorMsg("");
              }}
            />

            <div className="small text-body-secondary text-end mt-1">
              {name.length}/100
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-between mb-2">
            <h3 className="h6 fw-bold mb-0">Feladatok</h3>

            <span className="small text-body-secondary">
              {tasks.length} feladat
            </span>
          </div>

          <div className="vstack gap-3">
            {tasks.map((task, index) => (
              <EventTemplateTaskEditor
                key={task.localId}
                task={task}
                index={index}
                taskCount={tasks.length}
                locations={locations}
                cleaners={cleaners}
                disabled={submitting}
                onChange={(changes) => {
                  updateTask(task.localId, changes);
                  setErrorMsg("");
                }}
                onRemove={() => removeTask(task.localId)}
              />
            ))}
          </div>

          <button
            type="button"
            className="btn btn-outline-primary w-100 mt-3"
            disabled={submitting || tasks.length >= 100}
            onClick={addTask}
          >
            <i className="bi bi-plus-lg me-2" aria-hidden="true" />
            Feladat hozzáadása
          </button>

          {tasks.length >= 100 && (
            <div className="small text-body-secondary text-center mt-2">
              Egy sablon legfeljebb 100 feladatot tartalmazhat.
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
