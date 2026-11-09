import { useEffect, useState } from "react";

import {
  generateRoutineCleaningTasks,
  getRoutineCleaningTasks,
} from "../../api/cleaningApi";

import Modal from "../common/Modal";

import type { RoutineCleaningTask } from "../../api/cleaningApi";

import CreateCleaningRoutinePopup from "./CreateCleaningRoutinePopup";
import EditCleaningRoutinePopup from "./EditCleaningRoutinePopup";

import GroupedListSection from "../common/GroupedListSection";
import CleaningRoutineRow from "./CleaningRoutineRow";

import EmptyState from "../EmptyState";
import ErrorMessage from "../ErrorMessage";

import SearchInput from "../SearchInput";

const weekdayLabels: Record<number, string> = {
  1: "H",
  2: "K",
  3: "Sze",
  4: "Cs",
  5: "P",
  6: "Szo",
  7: "V",
};

function getLocalDate(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;

  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function formatSchedule(routine: RoutineCleaningTask): string {
  if (routine.routineType === "DAILY") {
    return "Minden nap";
  }

  return routine.weekdays
    .map((day) => weekdayLabels[day])
    .filter(Boolean)
    .join(", ");
}

interface RoutineAreaGroup {
  id: number;
  name: string;
  routines: RoutineCleaningTask[];
}

function sortRoutines(
  first: RoutineCleaningTask,
  second: RoutineCleaningTask,
): number {
  const areaDifference = first.location.area.name.localeCompare(
    second.location.area.name,
    "hu-HU",
  );

  if (areaDifference !== 0) {
    return areaDifference;
  }

  const locationDifference = first.location.name.localeCompare(
    second.location.name,
    "hu-HU",
  );

  if (locationDifference !== 0) {
    return locationDifference;
  }

  const timeDifference = (first.cleaningTime ?? "").localeCompare(
    second.cleaningTime ?? "",
  );

  if (timeDifference !== 0) {
    return timeDifference;
  }

  return first.id - second.id;
}

function groupRoutinesByArea(
  routines: RoutineCleaningTask[],
): RoutineAreaGroup[] {
  const groups = new Map<number, RoutineAreaGroup>();

  for (const routine of routines) {
    const area = routine.location.area;
    const existingGroup = groups.get(area.id);

    if (existingGroup) {
      existingGroup.routines.push(routine);
    } else {
      groups.set(area.id, {
        id: area.id,
        name: area.name,
        routines: [routine],
      });
    }
  }

  return Array.from(groups.values());
}

export default function CleaningRoutineList() {
  const [routines, setRoutines] = useState<RoutineCleaningTask[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [showCreatePopup, setShowCreatePopup] = useState(false);
  const [editingRoutine, setEditingRoutine] =
    useState<RoutineCleaningTask | null>(null);

  const [search, setSearch] = useState("");

  const [generationDate, setGenerationDate] = useState(getLocalDate());
  const [showGenerateConfirm, setShowGenerateConfirm] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const visibleRoutines = routines.filter((routine) => {
    if (!normalizedSearch) {
      return true;
    }

    const searchableText = [
      routine.title ?? "",
      routine.location.name,
      routine.location.roomNumber ?? "",
      routine.location.area.name,
      routine.cleaner?.firstName ?? "",
      routine.cleaner?.lastName ?? "",
      routine.isActive ? "Aktív" : "Inaktív",
      formatSchedule(routine),
      routine.cleaningTime ?? "",
    ]
      .join(" ")
      .toLocaleLowerCase("hu-HU");

    return searchableText.includes(normalizedSearch);
  });

  const routineAreas = groupRoutinesByArea(visibleRoutines);

  useEffect(() => {
    let active = true;

    async function loadRoutines() {
      setLoading(true);
      setErrorMsg("");

      try {
        const loadedRoutines = await getRoutineCleaningTasks();

        if (active) {
          setRoutines([...loadedRoutines].sort(sortRoutines));
        }
      } catch (error) {
        if (active) {
          setErrorMsg(
            error instanceof Error
              ? error.message
              : "A rutinok betöltése sikertelen.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadRoutines();

    return () => {
      active = false;
    };
  }, []);

  function handleCreated(routine: RoutineCleaningTask) {
    setRoutines((currentRoutines) =>
      [...currentRoutines, routine].sort(sortRoutines),
    );

    setSearch("");
    setSuccessMsg("A rutin sikeresen létrejött.");
    setShowCreatePopup(false);
  }

  function handleUpdated(updatedRoutine: RoutineCleaningTask) {
    setRoutines((currentRoutines) =>
      currentRoutines
        .map((routine) =>
          routine.id === updatedRoutine.id ? updatedRoutine : routine,
        )
        .sort(sortRoutines),
    );

    setSearch("");
    setSuccessMsg("A rutin módosítása sikeres.");
    setEditingRoutine(null);
  }

  function handleDeleted(routineId: number) {
    setRoutines((currentRoutines) =>
      currentRoutines.filter((routine) => routine.id !== routineId),
    );

    setSearch("");
    setSuccessMsg("A rutin törlése sikeres.");
    setEditingRoutine(null);
  }

  async function handleGenerateTasks() {
    if (isGenerating || !generationDate) {
      return;
    }

    setIsGenerating(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const result = await generateRoutineCleaningTasks(generationDate);

      setShowGenerateConfirm(false);

      if (result.createdCount > 0) {
        setSuccessMsg(
          `${result.createdCount} rutin feladat létrejött a(z) ${generationDate} napra.`,
        );
      } else {
        setSuccessMsg("Ehhez a dátumhoz nincs új létrehozható rutin feladat.");
      }
    } catch (error) {
      setShowGenerateConfirm(false);

      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A rutin feladatok létrehozása sikertelen.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <>
      <div className="row g-2 align-items-stretch mb-2">
        <div className="col min-w-0">
          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setSuccessMsg("");
            }}
            placeholder="Rutin, helyszín vagy takarító keresése..."
            mobilePlaceholder="Keresés..."
            ariaLabel="Ismétlődő rutinok keresése"
            disabled={loading || isGenerating}
          />
        </div>

        {/* Mobile actions */}
        <div className="col-auto d-sm-none">
          <div className="dropdown h-100">
            <button
              type="button"
              className="btn btn-primary dropdown-toggle h-100"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              aria-label="Rutinműveletek"
              disabled={loading || isGenerating}
            >
              <i className="bi bi-plus-lg" aria-hidden="true" />
            </button>

            <ul className="dropdown-menu dropdown-menu-end">
              <li>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setErrorMsg("");
                    setSuccessMsg("");
                    setShowCreatePopup(true);
                  }}
                >
                  <i className="bi bi-plus-lg me-2" aria-hidden="true" />
                  Új rutin
                </button>
              </li>

              <li>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setErrorMsg("");
                    setSuccessMsg("");
                    setShowGenerateConfirm(true);
                  }}
                >
                  <i className="bi bi-calendar-plus me-2" aria-hidden="true" />
                  Feladatok generálása
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Tablet and desktop actions */}
        <div className="col-auto d-none d-sm-block">
          <button
            type="button"
            className="btn btn-outline-primary h-100 text-nowrap"
            disabled={loading || isGenerating}
            onClick={() => {
              setErrorMsg("");
              setSuccessMsg("");
              setShowGenerateConfirm(true);
            }}
          >
            {isGenerating ? (
              <span
                className="spinner-border spinner-border-sm me-2"
                aria-hidden="true"
              />
            ) : (
              <i className="bi bi-calendar-plus me-2" aria-hidden="true" />
            )}
            Generálás
          </button>
        </div>

        <div className="col-auto d-none d-sm-block">
          <button
            type="button"
            className="btn btn-primary h-100 text-nowrap"
            disabled={loading || isGenerating}
            onClick={() => {
              setErrorMsg("");
              setSuccessMsg("");
              setShowCreatePopup(true);
            }}
          >
            <i className="bi bi-plus-lg me-2" aria-hidden="true" />
            Új rutin
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="alert alert-success alert-dismissible" role="status">
          {successMsg}

          <button
            type="button"
            className="btn-close"
            aria-label="Bezárás"
            onClick={() => setSuccessMsg("")}
          />
        </div>
      )}
      {errorMsg && (
        <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
      )}

      {loading ? (
        <div className="text-center py-5">
          <div
            className="spinner-border text-primary"
            role="status"
            aria-label="Rutinok betöltése"
          />
        </div>
      ) : routines.length === 0 ? (
        <EmptyState
          icon="bi-calendar2-week"
          message="Még nincs beállított takarítási rutin."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowCreatePopup(true)}
            >
              <i className="bi bi-plus-lg me-2" aria-hidden="true" />
              Első rutin létrehozása
            </button>
          }
        />
      ) : visibleRoutines.length === 0 ? (
        <EmptyState
          icon={normalizedSearch ? "bi-search" : "bi-funnel"}
          message="Nincs a keresésnek megfelelő rutin."
          action={
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => {
                setSearch("");
              }}
            >
              Keresés törlése
            </button>
          }
        />
      ) : (
        <div className="vstack gap-2">
          {routineAreas.map((area) => (
            <GroupedListSection
              key={area.id}
              title={area.name}
              count={area.routines.length}
            >
              {area.routines.map((routine) => (
                <CleaningRoutineRow
                  key={routine.id}
                  routine={routine}
                  schedule={formatSchedule(routine)}
                  onEdit={setEditingRoutine}
                />
              ))}
            </GroupedListSection>
          ))}
        </div>
      )}

      {editingRoutine && (
        <EditCleaningRoutinePopup
          key={editingRoutine.id}
          routine={editingRoutine}
          onClose={() => setEditingRoutine(null)}
          onUpdated={handleUpdated}
          onDeleted={handleDeleted}
        />
      )}

      <CreateCleaningRoutinePopup
        open={showCreatePopup}
        onClose={() => setShowCreatePopup(false)}
        onCreated={handleCreated}
      />

      <Modal
        id="generate-routine-cleaning-tasks"
        open={showGenerateConfirm}
        title="Rutin feladatok létrehozása"
        confirmText="Létrehozás"
        loadingText="Létrehozás..."
        cancelText="Mégse"
        isLoading={isGenerating}
        confirmDisabled={!generationDate}
        onConfirm={() => {
          void handleGenerateTasks();
        }}
        onClose={() => {
          if (!isGenerating) {
            setShowGenerateConfirm(false);
          }
        }}
      >
        <div className="mb-3">
          <label
            htmlFor="routine-generation-date"
            className="form-label fw-semibold"
          >
            Feladatok dátuma
            <span className="text-danger ms-1" aria-hidden="true">
              *
            </span>
            <span className="visually-hidden">kötelező</span>
          </label>

          <input
            id="routine-generation-date"
            type="date"
            className="form-control"
            value={generationDate}
            disabled={isGenerating}
            onChange={(event) => setGenerationDate(event.target.value)}
            required
          />
        </div>

        <p className="small text-body-secondary mb-0">
          A rendszer a kiválasztott napon érvényes aktív rutinokból hozza létre
          a takarítási feladatokat.
        </p>
      </Modal>
    </>
  );
}
