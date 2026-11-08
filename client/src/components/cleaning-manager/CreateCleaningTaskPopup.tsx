import { useEffect, useState } from "react";

import Modal from "../common/Modal";
import ErrorMessage from "../ErrorMessage";
import AreaLocationPicker from "../common/AreaLocationPicker";
import FormLabel from "../FormLabel";

import {
  createCleaningTask,
  getCleaningCleaners,
  getCleaningLocations,
} from "../../api/cleaningApi";

import type {
  CleaningCleanerOption,
  CleaningLocationGroup,
  CreatedCleaningTask,
} from "../../api/cleaningApi";

interface CreateCleaningTaskPopupProps {
  open: boolean;
  onClose: () => void;
  onCreated: (task: CreatedCleaningTask) => void;
}

function getLocalDate(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;

  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export default function CreateCleaningTaskPopup({
  open,
  onClose,
  onCreated,
}: CreateCleaningTaskPopupProps) {
  const [cleaners, setCleaners] = useState<CleaningCleanerOption[]>([]);
  const [locationGroups, setLocationGroups] = useState<CleaningLocationGroup[]>(
    [],
  );

  const [selectedAreaId, setSelectedAreaId] = useState(0);
  const [locationId, setLocationId] = useState("");

  const [cleanerId, setCleanerId] = useState("");
  const [taskDate, setTaskDate] = useState(getLocalDate());
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [loadingOptions, setLoadingOptions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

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

        setCleanerId((currentCleanerId) => {
          if (currentCleanerId) {
            return currentCleanerId;
          }

          return loadedCleaners[0] ? String(loadedCleaners[0].id) : "";
        });

        const firstGroup = loadedLocations[0];
        const firstLocation = firstGroup?.locations[0];

        setSelectedAreaId((currentAreaId) => {
          if (currentAreaId) {
            return currentAreaId;
          }

          return firstGroup?.id ?? 0;
        });

        setLocationId((currentLocationId) => {
          if (currentLocationId) {
            return currentLocationId;
          }

          return firstLocation ? String(firstLocation.id) : "";
        });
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
    setLocationId("");
    setCleanerId("");
    setTaskDate(getLocalDate());
    setTitle("");
    setDescription("");
    setErrorMsg("");
    setSelectedAreaId(0);
  }

  function handleClose() {
    if (isLoading) {
      return;
    }

    resetForm();
    onClose();
  }

  async function handleCreate() {
    if (isLoading || loadingOptions) {
      return;
    }

    const selectedLocationId = Number(locationId);

    const selectedCleanerId = cleanerId === "" ? null : Number(cleanerId);

    const normalizedTitle = title.trim();
    const normalizedDescription = description.trim();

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

    if (normalizedTitle.length > 50) {
      setErrorMsg("Az időpont / részlet legfeljebb 50 karakter lehet.");
      return;
    }

    if (normalizedDescription.length > 150) {
      setErrorMsg("A leírás legfeljebb 150 karakter lehet.");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const createdTask = await createCleaningTask({
        locationId: selectedLocationId,
        cleanerId: selectedCleanerId,
        taskDate,
        ...(normalizedTitle ? { title: normalizedTitle } : {}),
        ...(normalizedDescription
          ? { description: normalizedDescription }
          : {}),
      });

      resetForm();
      onCreated(createdTask);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A takarítási feladat létrehozása sikertelen.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Modal
      id="create-cleaning-task"
      open={open}
      title="Új takarítási feladat"
      confirmText="Létrehozás"
      loadingText="Létrehozás..."
      isLoading={isLoading}
      confirmDisabled={loadingOptions || !taskDate || !locationId}
      onConfirm={() => void handleCreate()}
      onClose={handleClose}
    >
      {errorMsg && (
        <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
      )}

      <div className="row g-3 mb-3">
        <div className="col-12 col-sm-6">
          <FormLabel htmlFor="create-cleaning-task-date" required>
            Dátum
          </FormLabel>

          <input
            id="create-cleaning-task-date"
            type="date"
            className="form-control"
            value={taskDate}
            onChange={(event) => setTaskDate(event.target.value)}
            disabled={isLoading || loadingOptions}
            required
          />
        </div>

        <div className="col-12 col-sm-6">
          <FormLabel htmlFor="create-cleaning-task-cleaner">
            Hozzárendelés
          </FormLabel>

          <select
            id="create-cleaning-task-cleaner"
            className="form-select"
            value={cleanerId}
            onChange={(event) => setCleanerId(event.target.value)}
            disabled={isLoading || loadingOptions}
          >
            <option value="">Bárki elvállalhatja</option>

            {cleaners.map((cleaner) => (
              <option key={cleaner.id} value={cleaner.id}>
                {cleaner.lastName} {cleaner.firstName}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-3">
        <AreaLocationPicker
          idPrefix="cleaning-create"
          locations={cleaningLocations}
          selectedAreaId={selectedAreaId}
          selectedLocationId={Number(locationId)}
          disabled={isLoading || loadingOptions}
          required
          onAreaChange={setSelectedAreaId}
          onLocationChange={(nextLocationId) =>
            setLocationId(nextLocationId === 0 ? "" : String(nextLocationId))
          }
        />
      </div>

      <div className="mb-3">
        <FormLabel htmlFor="create-cleaning-task-title">
          Időpont / részlet
        </FormLabel>

        <input
          id="create-cleaning-task-title"
          type="text"
          className="form-control"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Például: 08:00 vagy rendezvény után"
          maxLength={50}
          disabled={isLoading}
        />
      </div>

      <div>
        <FormLabel htmlFor="create-cleaning-task-description">Leírás</FormLabel>

        <textarea
          id="create-cleaning-task-description"
          className="form-control"
          rows={2}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="További utasítások a feladathoz..."
          maxLength={150}
          disabled={isLoading}
        />

        <div className="form-text text-end">{description.length}/150</div>
      </div>
    </Modal>
  );
}
