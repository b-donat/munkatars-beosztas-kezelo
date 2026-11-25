import { useEffect, useState } from "react";

import { getManagerCleaningTasks } from "../../api/cleaningApi";

import type { ManagerCleaningTask } from "../../api/cleaningApi";

import EmptyState from "../EmptyState";
import ErrorMessage from "../ErrorMessage";

import SearchInput from "../SearchInput";
import ManagerCleaningTaskSection from "./ManagerCleaningTaskSection";
import CleaningTaskFilterButton from "./CleaningTaskFilterButton";
import CleaningTaskPopup from "./CleaningTaskPopup";

import type { ManagerCleaningTaskFilter } from "../../types/managerCleaningTaskFilter";

import { groupManagerCleaningTasksByArea } from "../../utils/cleaningTask.utils";

function getLocalDate(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;

  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function getManagerTaskPriority(task: ManagerCleaningTask): number {
  if (task.status === "PENDING" && task.isGlobal) {
    return 0;
  }

  switch (task.status) {
    case "RECLEAN":
      return 1;

    case "PENDING":
      return 2;

    case "COMPLETED":
      return 3;

    case "APPROVED":
      return 4;

    case "DELETED":
      return 5;

    default:
      return 99;
  }
}

export default function CleaningTaskList() {
  const [tasks, setTasks] = useState<ManagerCleaningTask[]>([]);
  const [showCreatePopup, setShowCreatePopup] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedDate, setSelectedDate] = useState(getLocalDate());

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<ManagerCleaningTaskFilter>("ALL");

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");
  const [editingTask, setEditingTask] = useState<ManagerCleaningTask | null>(
    null,
  );

  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const taskCounts = {
    unassigned: tasks.filter(
      (task) => task.isGlobal && task.status === "PENDING",
    ).length,

    reclean: tasks.filter((task) => task.status === "RECLEAN").length,

    pending: tasks.filter((task) => !task.isGlobal && task.status === "PENDING")
      .length,

    completed: tasks.filter((task) => task.status === "COMPLETED").length,

    approved: tasks.filter((task) => task.status === "APPROVED").length,
  };
  const visibleTasks = tasks
    .filter((task) => {
      if (statusFilter === "ALL") {
        return true;
      }

      if (statusFilter === "UNASSIGNED") {
        return task.isGlobal && task.status === "PENDING";
      }

      if (statusFilter === "PENDING") {
        return !task.isGlobal && task.status === "PENDING";
      }

      return task.status === statusFilter;
    })
    .filter((task) => {
      if (!normalizedSearch) {
        return true;
      }

      const searchableText = [
        task.title ?? "",
        task.locationName,
        task.area.name,
        task.cleaner?.firstName ?? "",
        task.cleaner?.lastName ?? "",
        task.cleaner ? "" : "Szabad feladat Bárki elvállalhatja",
      ]
        .join(" ")
        .toLocaleLowerCase("hu-HU");

      return searchableText.includes(normalizedSearch);
    })
    .sort((first, second) => {
      const priorityDifference =
        getManagerTaskPriority(first) - getManagerTaskPriority(second);

      if (priorityDifference !== 0) {
        return priorityDifference;
      }

      const titleDifference = (first.title ?? "").localeCompare(
        second.title ?? "",
        "hu-HU",
      );

      if (titleDifference !== 0) {
        return titleDifference;
      }

      return first.locationName.localeCompare(second.locationName, "hu-HU");
    });

  const visibleAreas = groupManagerCleaningTasksByArea(visibleTasks);

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      setLoading(true);
      setErrorMsg("");
      setTasks([]);

      try {
        const loadedTasks = await getManagerCleaningTasks(selectedDate);
        if (active) {
          setTasks(loadedTasks);
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "A takarítási feladatok betöltése sikertelen.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    void loadTasks();

    return () => {
      active = false;
    };
  }, [selectedDate]);

  function handleStatusFilterClick(filter: ManagerCleaningTaskFilter) {
    setStatusFilter(filter);
    setSuccessMsg("");
  }

  function handleSaved(savedTask: ManagerCleaningTask) {
    const wasEditing = editingTask !== null;

    setTasks((currentTasks) => {
      const alreadyExists = currentTasks.some(
        (task) => task.id === savedTask.id,
      );

      if (alreadyExists) {
        if (savedTask.taskDate !== selectedDate) {
          return currentTasks.filter((task) => task.id !== savedTask.id);
        }

        return currentTasks.map((task) =>
          task.id === savedTask.id ? savedTask : task,
        );
      }

      if (savedTask.taskDate !== selectedDate) {
        return currentTasks;
      }

      return [savedTask, ...currentTasks];
    });

    setShowCreatePopup(false);
    setEditingTask(null);
    setStatusFilter("ALL");
    setSearch("");

    setSuccessMsg(
      wasEditing
        ? "A feladat módosítása sikeres."
        : "A feladat létrehozása sikeres.",
    );
  }

  function handleDeleted(taskId: number) {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== taskId),
    );

    setShowCreatePopup(false);
    setEditingTask(null);
    setSuccessMsg("A feladat törlése sikeres.");
  }

  return (
    <section>
      {!loading && !errorMsg && (
        <>
          {/* Mobile toolbar */}
          <div className="d-md-none mb-2">
            <div className="row g-2 align-items-stretch">
              <div className="col-auto">
                <button
                  type="button"
                  className={`btn h-100 px-3 ${
                    mobileSearchOpen || search
                      ? "btn-primary"
                      : "btn-outline-primary"
                  }`}
                  onClick={() => setMobileSearchOpen((current) => !current)}
                  aria-expanded={mobileSearchOpen}
                  aria-controls="mobile-cleaning-task-search"
                  aria-label={
                    mobileSearchOpen ? "Keresés bezárása" : "Keresés megnyitása"
                  }
                  title="Keresés"
                >
                  <i className="bi bi-search" aria-hidden="true" />
                </button>
              </div>

              <div className="col min-w-0">
                <label
                  htmlFor="cleaning-manager-task-date-mobile"
                  className="visually-hidden"
                >
                  Feladat dátuma
                </label>

                <input
                  id="cleaning-manager-task-date-mobile"
                  type="date"
                  className="form-control h-100 shadow-sm"
                  value={selectedDate}
                  disabled={loading}
                  onChange={(event) => {
                    if (!event.target.value) {
                      return;
                    }

                    setSelectedDate(event.target.value);
                    setStatusFilter("ALL");
                    setSearch("");
                    setMobileSearchOpen(false);
                    setSuccessMsg("");
                    setEditingTask(null);
                  }}
                  required
                />
              </div>

              <div className="col-auto">
                <button
                  type="button"
                  className="btn btn-primary h-100 px-3"
                  disabled={loading}
                  onClick={() => {
                    setErrorMsg("");
                    setSuccessMsg("");
                    setShowCreatePopup(true);
                    setEditingTask(null);
                  }}
                  aria-label="Új takarítási feladat létrehozása"
                  title="Új feladat"
                >
                  <i className="bi bi-plus-lg" aria-hidden="true" />
                </button>
              </div>
            </div>

            {(mobileSearchOpen || search) && (
              <div id="mobile-cleaning-task-search" className="mt-2">
                <SearchInput
                  value={search}
                  onChange={(value) => {
                    setSearch(value);
                    setSuccessMsg("");
                  }}
                  placeholder="Helyiség, terület vagy takarító keresése..."
                  ariaLabel="Takarítási feladatok keresése"
                  disabled={loading}
                />
              </div>
            )}
          </div>

          {/* Tablet and desktop toolbar */}
          <div className="row g-2 align-items-stretch mb-2 d-none d-md-flex">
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
                disabled={loading}
              />
            </div>

            <div className="col-3">
              <label
                htmlFor="cleaning-manager-task-date-desktop"
                className="visually-hidden"
              >
                Feladat dátuma
              </label>

              <input
                id="cleaning-manager-task-date-desktop"
                type="date"
                className="form-control h-100 shadow-sm"
                value={selectedDate}
                disabled={loading}
                onChange={(event) => {
                  if (!event.target.value) {
                    return;
                  }

                  setSelectedDate(event.target.value);
                  setStatusFilter("ALL");
                  setSearch("");
                  setSuccessMsg("");
                  setEditingTask(null);
                }}
                required
              />
            </div>

            <div className="col-auto">
              <button
                type="button"
                className="btn btn-primary h-100 px-3 text-nowrap"
                disabled={loading}
                onClick={() => {
                  setErrorMsg("");
                  setSuccessMsg("");
                  setShowCreatePopup(true);
                }}
              >
                <i className="bi bi-plus-lg me-2" aria-hidden="true" />
                Új feladat
              </button>
            </div>
          </div>

          {/* Desktop status buttons */}
          <div
            className="row row-cols-auto g-2 mb-2 d-none d-md-flex"
            role="group"
            aria-label="Feladatok szűrése"
          >
            <div className="col">
              <CleaningTaskFilterButton
                filter="ALL"
                activeFilter={statusFilter}
                count={tasks.length}
                onSelect={handleStatusFilterClick}
              >
                Összes
              </CleaningTaskFilterButton>
            </div>

            <div className="col">
              <CleaningTaskFilterButton
                filter="UNASSIGNED"
                activeFilter={statusFilter}
                count={taskCounts.unassigned}
                activeClassName="btn-warning"
                inactiveClassName="bg-warning-subtle text-warning-emphasis border"
                onSelect={handleStatusFilterClick}
              >
                Szabad
              </CleaningTaskFilterButton>
            </div>

            <div className="col">
              <CleaningTaskFilterButton
                filter="RECLEAN"
                activeFilter={statusFilter}
                count={taskCounts.reclean}
                activeClassName="btn-warning"
                inactiveClassName="bg-warning-subtle text-warning-emphasis border"
                onSelect={handleStatusFilterClick}
              >
                Újratakarítandó
              </CleaningTaskFilterButton>
            </div>

            <div className="col">
              <CleaningTaskFilterButton
                filter="PENDING"
                activeFilter={statusFilter}
                count={taskCounts.pending}
                onSelect={handleStatusFilterClick}
              >
                Takarítandó
              </CleaningTaskFilterButton>
            </div>

            <div className="col">
              <CleaningTaskFilterButton
                filter="COMPLETED"
                activeFilter={statusFilter}
                count={taskCounts.completed}
                onSelect={handleStatusFilterClick}
              >
                Teljesítve
              </CleaningTaskFilterButton>
            </div>

            <div className="col">
              <CleaningTaskFilterButton
                filter="APPROVED"
                activeFilter={statusFilter}
                count={taskCounts.approved}
                activeClassName="btn-success"
                inactiveClassName="bg-success-subtle text-success-emphasis border"
                onSelect={handleStatusFilterClick}
              >
                Elfogadva
              </CleaningTaskFilterButton>
            </div>
          </div>
        </>
      )}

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
        <div className="text-center py-4">
          <div
            className="spinner-border text-primary"
            role="status"
            aria-label="Feladatok betöltése"
          />
        </div>
      ) : errorMsg ? null : visibleAreas.length === 0 ? (
        <EmptyState
          icon={
            normalizedSearch || statusFilter !== "ALL"
              ? "bi-search"
              : "bi-clipboard2"
          }
          message={
            normalizedSearch || statusFilter !== "ALL"
              ? "Nincs találat."
              : "Nincs megjeleníthető takarítási feladat."
          }
        />
      ) : (
        <div className="vstack gap-2">
          {visibleAreas.map((area) => (
            <ManagerCleaningTaskSection
              key={area.id}
              area={area}
              onEdit={(task) => {
                setShowCreatePopup(false);
                setEditingTask(task);
                setSuccessMsg("");
              }}
            />
          ))}
        </div>
      )}
      {(showCreatePopup || editingTask !== null) && (
        <CleaningTaskPopup
          key={editingTask?.id ?? "create"}
          open={true}
          task={editingTask}
          onClose={() => {
            setShowCreatePopup(false);
            setEditingTask(null);
          }}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
        />
      )}
    </section>
  );
}
