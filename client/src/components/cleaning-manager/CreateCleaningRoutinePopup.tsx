import { useEffect, useState } from "react";

import {
  createRoutineCleaningTask,
  getCleaningCleaners,
  getCleaningLocations,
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

interface CreateCleaningRoutinePopupProps {
  open: boolean;
  onClose: () => void;
  onCreated: (routine: RoutineCleaningTask) => void;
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

export default function CreateCleaningRoutinePopup({
  open,
  onClose,
  onCreated,
}: CreateCleaningRoutinePopupProps) {
  const [cleaners, setCleaners] = useState<CleaningCleanerOption[]>([]);

  const [locationGroups, setLocationGroups] = useState<CleaningLocationGroup[]>(
    [],
  );

  const [selectedAreaId, setSelectedAreaId] = useState(0);
  const [locationId, setLocationId] = useState("");
  const [cleanerId, setCleanerId] = useState("");
  const [title, setTitle] = useState("");
  const [cleaningTime, setCleaningTime] = useState("");

  const [routineType, setRoutineType] = useState<CleaningRoutineType>("DAILY");

  const [weekdays, setWeekdays] = useState<number[]>([]);

  const [loadingOptions, setLoadingOptions] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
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
    if (!open) {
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
  }, [open]);

  function resetForm() {
    setSelectedAreaId(0);
    setLocationId("");
    setCleanerId("");
    setTitle("");
    setCleaningTime("");
    setRoutineType("DAILY");
    setWeekdays([]);
    setErrorMsg("");
  }

  function handleClose() {
    if (isSaving) {
      return;
    }

    resetForm();
    onClose();
  }

  function toggleWeekday(weekday: number) {
    setWeekdays((currentWeekdays) => {
      if (currentWeekdays.includes(weekday)) {
        return currentWeekdays.filter(
          (currentWeekday) => currentWeekday !== weekday,
        );
      }

      return [...currentWeekdays, weekday].sort(
        (first, second) => first - second,
      );
    });

    setErrorMsg("");
  }

  async function handleSave() {
    if (isSaving || loadingOptions) {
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
      const createdRoutine = await createRoutineCleaningTask({
        locationId: selectedLocationId,
        cleanerId: selectedCleanerId,
        title: normalizedTitle || null,
        routineType,
        cleaningTime: cleaningTime || null,
        weekdays: routineType === "WEEKLY" ? weekdays : [],
      });

      resetForm();
      onCreated(createdRoutine);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A rutin létrehozása sikertelen.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      id="create-cleaning-routine"
      open={open}
      title="Új rutin"
      confirmText="Létrehozás"
      loadingText="Létrehozás..."
      isLoading={isSaving}
      confirmDisabled={
        loadingOptions ||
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
            idPrefix="cleaning-routine-create"
            locations={locations}
            selectedAreaId={selectedAreaId}
            selectedLocationId={Number(locationId)}
            disabled={isSaving || loadingOptions}
            required
            floatingLabels
            onAreaChange={(nextAreaId) => {
              setSelectedAreaId(nextAreaId);
              setLocationId("");
              setErrorMsg("");
            }}
            onLocationChange={(nextLocationId) => {
              setLocationId(nextLocationId === 0 ? "" : String(nextLocationId));

              setErrorMsg("");
            }}
          />
        </div>

        <div className="col-12 col-sm-6">
          <div className="form-floating">
            <select
              id="create-cleaning-routine-cleaner"
              className="form-select"
              value={cleanerId}
              onChange={(event) => setCleanerId(event.target.value)}
              disabled={isSaving || loadingOptions}
            >
              <option value="">Bárki elvállalhatja</option>

              {cleaners.map((cleaner) => (
                <option key={cleaner.id} value={cleaner.id}>
                  {cleaner.lastName} {cleaner.firstName}
                </option>
              ))}
            </select>

            <label htmlFor="create-cleaning-routine-cleaner">
              Hozzárendelés
            </label>
          </div>
        </div>

        <div className="col-12 col-sm-6">
          <div className="form-floating">
            <input
              id="create-cleaning-routine-time"
              type="time"
              className="form-control"
              value={cleaningTime}
              onChange={(event) => setCleaningTime(event.target.value)}
              disabled={isSaving || loadingOptions}
              placeholder="Időpont"
            />

            <label htmlFor="create-cleaning-routine-time">Időpont</label>
          </div>
        </div>

        <div className="col-12">
          <div className="form-floating">
            <input
              id="create-cleaning-routine-title"
              type="text"
              className="form-control"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={30}
              placeholder="Rövid részlet"
              disabled={isSaving || loadingOptions}
            />

            <label htmlFor="create-cleaning-routine-title">Rövid részlet</label>
          </div>

          {title.length >= 20 && (
            <div className="form-text text-end">{title.length}/30</div>
          )}
        </div>

        <div className="col-12">
          <div className="form-floating">
            <select
              id="create-cleaning-routine-type"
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
              disabled={isSaving || loadingOptions}
            >
              <option value="DAILY">Minden nap</option>

              <option value="WEEKLY">Kiválasztott napokon</option>
            </select>

            <label htmlFor="create-cleaning-routine-type">Gyakoriság</label>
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
                      selected ? "btn btn-primary" : "btn btn-outline-secondary"
                    }
                    aria-pressed={selected}
                    onClick={() => toggleWeekday(weekday.value)}
                    disabled={isSaving || loadingOptions}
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
  );
}
