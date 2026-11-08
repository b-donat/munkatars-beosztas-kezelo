import { useEffect, useState } from "react";

import { getManagerCleaningTasks } from "../../api/cleaningApi";

import type {
  CreatedCleaningTask,
  ManagerCleaningTask,
} from "../../api/cleaningApi";

import CreateCleaningTaskPopup from "./CreateCleaningTaskPopup";
import EmptyState from "../EmptyState";
import ErrorMessage from "../ErrorMessage";

import SearchInput from "../SearchInput";
import type { CleaningTaskStatus } from "../../types/status";

import ManagerCleaningTaskSection from "./ManagerCleaningTaskSection";

import { groupManagerCleaningTasksByArea } from "../../utils/cleaningTask.utils";

type ManagerStatusFilter = "ALL" | "UNAPPROVED" | CleaningTaskStatus;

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
  const [statusFilter, setStatusFilter] = useState<ManagerStatusFilter>("ALL");

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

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

      if (statusFilter === "UNAPPROVED") {
        return task.status !== "APPROVED";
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
        task.cleaner ? "" : "Bárki elvállalhatja",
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

  function handleCreated(task: CreatedCleaningTask) {
    const createdManagerTask: ManagerCleaningTask = {
      id: task.id,
      title: task.title,
      taskDate: task.taskDate,
      status: task.status,
      isGlobal: task.isGlobal,
      locationName: [task.location.roomNumber, task.location.name]
        .filter(Boolean)
        .join(" - "),
      area: task.location.area,
      cleaner: task.cleaner,
    };

    if (createdManagerTask.taskDate === selectedDate) {
      setTasks((currentTasks) => [createdManagerTask, ...currentTasks]);
    }

    setShowCreatePopup(false);

    setSuccessMsg(
      `A(z) ${createdManagerTask.locationName} feladat sikeresen létrejött.`,
    );
  }

  return (
    <section>
      <div className="d-flex align-items-center justify-content-between gap-3 px-1 mb-2">
        <h2 className="h5 mb-0">
          Takarítási feladatok
          <span className="fw-normal text-body-secondary ms-2">
            ({visibleTasks.length})
          </span>
        </h2>

        <button
          type="button"
          className="btn btn-primary flex-shrink-0"
          onClick={() => setShowCreatePopup(true)}
          aria-label="Új takarítási feladat létrehozása"
          title="Új feladat"
        >
          <i className="bi bi-plus-lg me-sm-2" aria-hidden="true" />
          <span className="d-none d-sm-inline">Új feladat</span>
        </button>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-12 col-md-3">
          <label
            htmlFor="cleaning-manager-task-date"
            className="visually-hidden"
          >
            Feladat dátuma
          </label>

          <input
            id="cleaning-manager-task-date"
            type="date"
            className="form-control h-100 shadow-sm"
            value={selectedDate}
            onChange={(event) => {
              setSelectedDate(event.target.value);
              setSuccessMsg("");
            }}
          />
        </div>

        <div className="col-12 col-md">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Helyiség, terület vagy takarító keresése..."
          />
        </div>

        <div className="col-12 col-md-3">
          <select
            className="form-select h-100 shadow-sm"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as ManagerStatusFilter);
            }}
            aria-label="Feladatok szűrése státusz szerint"
          >
            <option value="UNAPPROVED">Még nem elfogadott</option>
            <option value="COMPLETED">Ellenőrzésre vár</option>
            <option value="PENDING">Takarítandó</option>
            <option value="RECLEAN">Újratakarítandó</option>
            <option value="APPROVED">Elfogadva</option>
            <option value="ALL">Minden feladat</option>
          </select>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3">
        <span className="badge rounded-2 text-bg-warning px-3 py-2">
          Szabad: {taskCounts.unassigned}
        </span>

        <span className="badge rounded-2 bg-warning-subtle text-warning-emphasis border px-3 py-2">
          Újratakarítandó: {taskCounts.reclean}
        </span>

        <span className="badge rounded-2 text-bg-light border px-3 py-2">
          Takarítandó: {taskCounts.pending}
        </span>

        <span className="badge rounded-2 text-bg-light border px-3 py-2">
          Teljesítve: {taskCounts.completed}
        </span>

        <span className="badge rounded-2 bg-success-subtle text-success-emphasis border px-3 py-2">
          Elfogadva: {taskCounts.approved}
        </span>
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
        <div className="text-center py-4">
          <div
            className="spinner-border text-primary"
            role="status"
            aria-label="Feladatok betöltése"
          />
        </div>
      ) : errorMsg ? null : visibleAreas.length === 0 ? (
        <EmptyState
          icon={normalizedSearch ? "bi-search" : "bi-clipboard2"}
          message={
            normalizedSearch
              ? "Nincs találat."
              : statusFilter === "COMPLETED"
                ? "Nincs ellenőrzésre váró feladat."
                : "Nincs megjeleníthető takarítási feladat."
          }
        />
      ) : (
        <div className="vstack gap-3">
          {visibleAreas.map((area) => (
            <ManagerCleaningTaskSection key={area.id} area={area} />
          ))}
        </div>
      )}
      <CreateCleaningTaskPopup
        open={showCreatePopup}
        onClose={() => setShowCreatePopup(false)}
        onCreated={handleCreated}
      />
    </section>
  );
}
