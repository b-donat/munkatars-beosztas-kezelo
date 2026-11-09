import { useEffect, useState } from "react";

import { getRoutineCleaningTasks } from "../../api/cleaningApi";

import type { RoutineCleaningTask } from "../../api/cleaningApi";

import CreateCleaningRoutinePopup from "./CreateCleaningRoutinePopup";
import EditCleaningRoutinePopup from "./EditCleaningRoutinePopup";

import GroupedListSection from "../common/GroupedListSection";
import CleaningRoutineRow from "./CleaningRoutineRow";

import EmptyState from "../EmptyState";
import ErrorMessage from "../ErrorMessage";

const weekdayLabels: Record<number, string> = {
  1: "H",
  2: "K",
  3: "Sze",
  4: "Cs",
  5: "P",
  6: "Szo",
  7: "V",
};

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

  const routineAreas = groupRoutinesByArea(routines);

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

    setEditingRoutine(null);
  }

  function handleDeleted(routineId: number) {
    setRoutines((currentRoutines) =>
      currentRoutines.filter((routine) => routine.id !== routineId),
    );

    setEditingRoutine(null);
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div
          className="spinner-border text-primary"
          role="status"
          aria-label="Rutinok betöltése"
        />
      </div>
    );
  }

  return (
    <>
      <div className="d-flex justify-content-end mb-3">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setErrorMsg("");
            setShowCreatePopup(true);
          }}
        >
          <i className="bi bi-plus-lg me-2" aria-hidden="true" />
          Új rutin
        </button>
      </div>
      {errorMsg && (
        <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
      )}

      {!errorMsg &&
        (routines.length === 0 ? (
          <EmptyState
            icon="bi-calendar2-week"
            message="Még nincs beállított takarítási rutin."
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
        ))}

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
    </>
  );
}
