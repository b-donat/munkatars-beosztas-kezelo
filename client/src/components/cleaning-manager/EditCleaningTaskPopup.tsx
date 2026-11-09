import { useEffect, useState } from "react";

import {
  getCleaningCleaners,
  getCleaningLocations,
  updateCleaningTask,
} from "../../api/cleaningApi";

import type {
  CleaningCleanerOption,
  CleaningLocationGroup,
  ManagerCleaningTask,
} from "../../api/cleaningApi";

import Modal from "../common/Modal";
import AreaLocationPicker from "../common/AreaLocationPicker";
import ErrorMessage from "../ErrorMessage";
import StatusBadge from "../StatusBadge";

interface EditCleaningTaskPopupProps {
  task: ManagerCleaningTask;
  onClose: () => void;
  onUpdated: (task: ManagerCleaningTask) => void;
}

export default function EditCleaningTaskPopup({
  task,
  onClose,
  onUpdated,
}: EditCleaningTaskPopupProps) {
  const [cleaners, setCleaners] = useState<CleaningCleanerOption[]>([]);

  const [locationGroups, setLocationGroups] = useState<CleaningLocationGroup[]>(
    [],
  );

  const [selectedAreaId, setSelectedAreaId] = useState(task.area.id);

  const [locationId, setLocationId] = useState(String(task.location.id));

  const [cleanerId, setCleanerId] = useState(
    task.cleaner ? String(task.cleaner.id) : "",
  );

  const [taskDate, setTaskDate] = useState(task.taskDate);

  const [title, setTitle] = useState(task.title ?? "");

  const [loadingOptions, setLoadingOptions] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const editable = task.status === "PENDING" || task.status === "RECLEAN";

  const cleaningLocations = locationGroups.flatMap((group) =>
    group.locations.map((location) => ({
      id: location.id,
      name: location.name,
      roomNumber: null,
      area: {
        id: group.id,
        name: group.name,
      },
    })),
  );

  useEffect(() => {
    if (!editable) {
      return;
    }

    let active = true;

    async function loadOptions() {
      setLoadingOptions(true);
      setErrorMsg("");

      try {
        const [loadedCleaners, loadedLocations] = await Promise.all([
          getCleaningCleaners(),
          getCleaningLocations(),
        ]);

        if (!active) {
          return;
        }

        setCleaners(loadedCleaners);
        setLocationGroups(loadedLocations);
      } catch (error) {
        if (active) {
          setErrorMsg(
            error instanceof Error
              ? error.message
              : "A választható adatok betöltése sikertelen.",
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
  }, [editable]);

  function handleClose() {
    if (isSaving) {
      return;
    }

    onClose();
  }

  async function handleSave() {
    if (!editable || isSaving || loadingOptions) {
      return;
    }

    const selectedLocationId = Number(locationId);

    const selectedCleanerId = cleanerId === "" ? null : Number(cleanerId);

    if (task.status === "RECLEAN" && selectedCleanerId === null) {
      setErrorMsg("Az újratakarítandó feladathoz takarítót kell rendelni.");
      return;
    }

    const normalizedTitle = title.trim();

    if (!taskDate) {
      setErrorMsg("Add meg a feladat dátumát.");
      return;
    }

    if (!Number.isInteger(selectedLocationId) || selectedLocationId < 1) {
      setErrorMsg("Válassz helyiséget.");
      return;
    }

    if (
      selectedCleanerId !== null &&
      (!Number.isInteger(selectedCleanerId) || selectedCleanerId < 1)
    ) {
      setErrorMsg("Válassz érvényes takarítót.");
      return;
    }

    if (normalizedTitle.length > 30) {
      setErrorMsg("A részlet legfeljebb 30 karakter lehet.");
      return;
    }

    setIsSaving(true);
    setErrorMsg("");

    try {
      const updatedTask = await updateCleaningTask(task.id, {
        title: normalizedTitle || null,
        taskDate,
        locationId: selectedLocationId,
        cleanerId: selectedCleanerId,
      });

      onUpdated(updatedTask);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A feladat módosítása sikertelen.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      id="edit-cleaning-task"
      open
      title={editable ? "Szerkesztése" : "Részletek"}
      headerEnd={<StatusBadge status={task.status} />}
      confirmText={editable ? "Mentés" : "Bezárás"}
      loadingText="Mentés..."
      isLoading={isSaving}
      confirmDisabled={editable && (loadingOptions || !taskDate || !locationId)}
      onConfirm={() => {
        if (editable) {
          void handleSave();
        } else {
          onClose();
        }
      }}
      onClose={handleClose}
    >
      {errorMsg && (
        <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
      )}

      {editable ? (
        <div className="row g-3">
          <div className="col-12 col-sm-6">
            <div className="form-floating">
              <input
                id="edit-cleaning-task-date"
                type="date"
                className="form-control"
                value={taskDate}
                onChange={(event) => setTaskDate(event.target.value)}
                disabled={isSaving || loadingOptions}
                placeholder="Dátum"
                required
              />

              <label htmlFor="edit-cleaning-task-date">Dátum *</label>
            </div>
          </div>

          <div className="col-12 col-sm-6">
            <div className="form-floating">
              <select
                id="edit-cleaning-task-cleaner"
                className="form-select"
                value={cleanerId}
                onChange={(event) => setCleanerId(event.target.value)}
                disabled={isSaving || loadingOptions}
                aria-label="Hozzárendelés"
              >
                {task.status !== "RECLEAN" && (
                  <option value="">Bárki elvállalhatja</option>
                )}

                {cleaners.map((cleaner) => (
                  <option key={cleaner.id} value={cleaner.id}>
                    {cleaner.lastName} {cleaner.firstName}
                  </option>
                ))}
              </select>

              <label htmlFor="edit-cleaning-task-cleaner">Hozzárendelés</label>
            </div>
          </div>

          <div className="col-12">
            <AreaLocationPicker
              idPrefix="cleaning-edit"
              locations={cleaningLocations}
              selectedAreaId={selectedAreaId}
              selectedLocationId={Number(locationId)}
              disabled={isSaving || loadingOptions}
              required
              floatingLabels
              onAreaChange={setSelectedAreaId}
              onLocationChange={(nextLocationId) =>
                setLocationId(
                  nextLocationId === 0 ? "" : String(nextLocationId),
                )
              }
            />
          </div>

          <div className="col-12">
            <div className="form-floating">
              <input
                id="edit-cleaning-task-title"
                type="text"
                className="form-control"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={30}
                placeholder="Részlet"
                disabled={isSaving}
              />

              <label htmlFor="edit-cleaning-task-title">
                Részlet, például 08:00
              </label>
            </div>

            {title.length >= 20 && (
              <div className="form-text text-end">{title.length}/30</div>
            )}
          </div>
        </div>
      ) : (
        <dl className="row mb-0">
          <dt className="col-5">Terület</dt>
          <dd className="col-7">{task.area.name}</dd>

          <dt className="col-5">Helyiség</dt>
          <dd className="col-7">{task.locationName}</dd>

          <dt className="col-5">Időpont / megjegyzés</dt>
          <dd className="col-7">{task.title || "Nincs megadva"}</dd>

          <dt className="col-5">Dátum</dt>
          <dd className="col-7">{task.taskDate}</dd>

          <dt className="col-5">Hozzárendelés</dt>
          <dd className="col-7">
            {task.cleaner
              ? `${task.cleaner.lastName} ${task.cleaner.firstName}`
              : "Szabad feladat"}
          </dd>
        </dl>
      )}

      {task.inspectorComment && (
        <div className="alert alert-warning py-2 px-3 mt-3 mb-0">
          <div className="small fw-semibold mb-1">Ellenőri megjegyzés</div>

          <div className="small text-break">{task.inspectorComment}</div>
        </div>
      )}

      {task.cleanerComment && (
        <div className="alert alert-secondary py-2 px-3 mt-2 mb-0">
          <div className="small fw-semibold mb-1">Takarítói megjegyzés</div>

          <div className="small text-break">{task.cleanerComment}</div>
        </div>
      )}
    </Modal>
  );
}
