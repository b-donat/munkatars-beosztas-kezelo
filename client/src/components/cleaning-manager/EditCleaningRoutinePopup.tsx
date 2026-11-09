import { useEffect, useState } from "react";

import {
  deleteRoutineCleaningTask,
  getCleaningCleaners,
  getCleaningLocations,
  updateRoutineCleaningTask,
} from "../../api/cleaningApi";

import type {
  CleaningCleanerOption,
  CleaningLocationGroup,
  CleaningRoutineType,
  RoutineCleaningTask,
} from "../../api/cleaningApi";

import Modal from "../common/Modal";
import AreaLocationPicker from "../common/AreaLocationPicker";
import ErrorMessage from "../ErrorMessage";

interface EditCleaningRoutinePopupProps {
  routine: RoutineCleaningTask;
  onClose: () => void;
  onUpdated: (routine: RoutineCleaningTask) => void;
  onDeleted: (routineId: number) => void;
}

const weekdayOptions = [
  { value: 1, label: "H" },
  { value: 2, label: "K" },
  { value: 3, label: "Sze" },
  { value: 4, label: "Cs" },
  { value: 5, label: "P" },
  { value: 6, label: "Szo" },
  { value: 7, label: "V" },
];

export default function EditCleaningRoutinePopup({
  routine,
  onClose,
  onUpdated,
  onDeleted,
}: EditCleaningRoutinePopupProps) {
  const [cleaners, setCleaners] = useState<CleaningCleanerOption[]>([]);

  const [locationGroups, setLocationGroups] = useState<CleaningLocationGroup[]>(
    [],
  );

  const [selectedAreaId, setSelectedAreaId] = useState(
    routine.location.area.id,
  );

  const [locationId, setLocationId] = useState(String(routine.location.id));

  const [cleanerId, setCleanerId] = useState(
    routine.cleaner ? String(routine.cleaner.id) : "",
  );

  const [title, setTitle] = useState(routine.title ?? "");

  const [cleaningTime, setCleaningTime] = useState(routine.cleaningTime ?? "");

  const [routineType, setRoutineType] = useState<CleaningRoutineType>(
    routine.routineType,
  );

  const [weekdays, setWeekdays] = useState<number[]>(routine.weekdays);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const locations = locationGroups.flatMap((group) =>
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
  }, []);

  function toggleWeekday(weekday: number) {
    setWeekdays((currentWeekdays) =>
      currentWeekdays.includes(weekday)
        ? currentWeekdays.filter((value) => value !== weekday)
        : [...currentWeekdays, weekday].sort((first, second) => first - second),
    );

    setErrorMsg("");
  }
  function handleClose() {
    if (isSaving || isDeleting) {
      return;
    }

    onClose();
  }

  async function handleSave() {
    if (isSaving || isDeleting || loadingOptions) {
      return;
    }

    const selectedLocationId = Number(locationId);
    const selectedCleanerId = cleanerId === "" ? null : Number(cleanerId);
    const normalizedTitle = title.trim();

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
      setErrorMsg("A rövid részlet legfeljebb 30 karakter lehet.");
      return;
    }

    if (cleaningTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(cleaningTime)) {
      setErrorMsg("Az időpont formátuma HH:mm legyen.");
      return;
    }

    if (routineType === "WEEKLY" && weekdays.length === 0) {
      setErrorMsg("Heti rutinhoz legalább egy napot válassz.");
      return;
    }

    setIsSaving(true);
    setErrorMsg("");

    try {
      const updatedRoutine = await updateRoutineCleaningTask(routine.id, {
        locationId: selectedLocationId,
        cleanerId: selectedCleanerId,
        title: normalizedTitle || null,
        routineType,
        cleaningTime: cleaningTime || null,
        weekdays: routineType === "WEEKLY" ? weekdays : [],
        isActive: routine.isActive,
      });

      onUpdated(updatedRoutine);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "A rutin módosítása sikertelen.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (isDeleting) {
      return;
    }

    setIsDeleting(true);
    setErrorMsg("");

    try {
      await deleteRoutineCleaningTask(routine.id);
      onDeleted(routine.id);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "A rutin törlése sikertelen.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <Modal
        id="edit-cleaning-routine"
        open={!showDeleteConfirm}
        title="Rutin szerkesztése"
        confirmText="Mentés"
        loadingText="Mentés..."
        isLoading={isSaving}
        footerStart={
          <button
            type="button"
            className="btn btn-outline-danger"
            disabled={isSaving || isDeleting || loadingOptions}
            onClick={() => {
              setErrorMsg("");
              setShowDeleteConfirm(true);
            }}
          >
            <i className="bi bi-trash3 me-2" aria-hidden="true" />
            Törlés
          </button>
        }
        confirmDisabled={
          loadingOptions ||
          isDeleting ||
          !locationId ||
          (routineType === "WEEKLY" && weekdays.length === 0)
        }
        onConfirm={() => {
          void handleSave();
        }}
        onClose={handleClose}
      >
        {errorMsg && (
          <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
        )}

        <div className="row g-3">
          <div className="col-12">
            <AreaLocationPicker
              idPrefix="cleaning-routine-edit"
              locations={locations}
              selectedAreaId={selectedAreaId}
              selectedLocationId={Number(locationId)}
              disabled={isSaving || isDeleting || loadingOptions}
              required
              floatingLabels
              onAreaChange={(nextAreaId) => {
                setSelectedAreaId(nextAreaId);
                setLocationId("");
                setErrorMsg("");
              }}
              onLocationChange={(nextLocationId) => {
                setLocationId(
                  nextLocationId === 0 ? "" : String(nextLocationId),
                );

                setErrorMsg("");
              }}
            />
          </div>

          <div className="col-12 col-sm-6">
            <div className="form-floating">
              <select
                id="edit-cleaning-routine-cleaner"
                className="form-select"
                value={cleanerId}
                onChange={(event) => setCleanerId(event.target.value)}
                disabled={isSaving || isDeleting || loadingOptions}
              >
                <option value="">Bárki elvállalhatja</option>

                {cleaners.map((cleaner) => (
                  <option key={cleaner.id} value={cleaner.id}>
                    {cleaner.lastName} {cleaner.firstName}
                  </option>
                ))}
              </select>

              <label htmlFor="edit-cleaning-routine-cleaner">
                Hozzárendelés
              </label>
            </div>
          </div>

          <div className="col-12 col-sm-6">
            <div className="form-floating">
              <input
                id="edit-cleaning-routine-time"
                type="time"
                className="form-control"
                value={cleaningTime}
                onChange={(event) => setCleaningTime(event.target.value)}
                disabled={isSaving || isDeleting || loadingOptions}
                placeholder="Időpont"
              />

              <label htmlFor="edit-cleaning-routine-time">Időpont</label>
            </div>
          </div>

          <div className="col-12">
            <div className="form-floating">
              <input
                id="edit-cleaning-routine-title"
                type="text"
                className="form-control"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={30}
                placeholder="Rövid részlet"
                disabled={isSaving || isDeleting || loadingOptions}
              />

              <label htmlFor="edit-cleaning-routine-title">Rövid részlet</label>
            </div>

            {title.length >= 20 && (
              <div className="form-text text-end">{title.length}/30</div>
            )}
          </div>

          <div className="col-12">
            <div className="form-floating">
              <select
                id="edit-cleaning-routine-type"
                className="form-select"
                value={routineType}
                onChange={(event) => {
                  const nextType = event.target.value as CleaningRoutineType;

                  setRoutineType(nextType);
                  setErrorMsg("");

                  if (nextType === "DAILY") {
                    setWeekdays([]);
                  }
                }}
                disabled={isSaving || isDeleting || loadingOptions}
              >
                <option value="DAILY">Minden nap</option>

                <option value="WEEKLY">Kiválasztott napokon</option>
              </select>

              <label htmlFor="edit-cleaning-routine-type">Gyakoriság</label>
            </div>
          </div>

          {routineType === "WEEKLY" && (
            <div className="col-12">
              <div className="small fw-semibold mb-2">Napok *</div>

              <div
                className="d-flex flex-wrap gap-2"
                role="group"
                aria-label="Heti napok"
              >
                {weekdayOptions.map((weekday) => {
                  const selected = weekdays.includes(weekday.value);

                  return (
                    <button
                      key={weekday.value}
                      type="button"
                      className={
                        selected
                          ? "btn btn-primary"
                          : "btn btn-outline-secondary"
                      }
                      aria-pressed={selected}
                      onClick={() => toggleWeekday(weekday.value)}
                      disabled={isSaving || isDeleting || loadingOptions}
                    >
                      {weekday.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Modal>

      {showDeleteConfirm && (
        <Modal
          id="delete-cleaning-routine"
          open
          title="Rutin törlése"
          confirmText="Törlés"
          loadingText="Törlés..."
          cancelText="Mégse"
          isLoading={isDeleting}
          onConfirm={() => {
            void handleDelete();
          }}
          onClose={() => {
            if (!isDeleting) {
              setErrorMsg("");
              setShowDeleteConfirm(false);
            }
          }}
        >
          {errorMsg && (
            <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
          )}

          <p className="mb-3">Biztosan törlöd ezt a rutint?</p>

          <div className="alert alert-light border mb-0">
            <strong className="d-block">
              {routine.location.roomNumber
                ? `${routine.location.roomNumber} - ${routine.location.name}`
                : routine.location.name}
            </strong>

            {routine.title && (
              <span className="small text-body-secondary">{routine.title}</span>
            )}
          </div>

          <p className="small text-body-secondary mt-3 mb-0">
            A már létrejött takarítási feladatok megmaradnak. Csak a
            rutinbeállítás törlődik.
          </p>
        </Modal>
      )}
    </>
  );
}
