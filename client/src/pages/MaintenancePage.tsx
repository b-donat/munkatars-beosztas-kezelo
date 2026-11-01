import { useState } from "react";

import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import MaintenanceCard from "../components/MaintenanceCard";
import SearchInput from "../components/SearchInput";

import { initialMaintenanceTasks } from "../data/mockMaintenance";
import type { MaintenanceStatus } from "../types/status";
import MaintenanceCompletePopup from "../components/MaintenanceCompletePopup";

import MaintenanceDetailsPopup from "../components/MaintenanceDetailsPopup";
import { getPrimaryMaintenanceWorker } from "../utils/maintenanceFormat";
import type { MaintenanceTask } from "../types/maintenance";

type MaintenanceViewFilter = "ACTIVE" | "ALL" | MaintenanceStatus;

const TASKS_PER_PAGE = 12;

export default function MaintenancePage() {
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState<MaintenanceTask[]>(
    initialMaintenanceTasks,
  );
  const [completing, setCompleting] = useState(false);

  const [statusFilter, setStatusFilter] =
    useState<MaintenanceViewFilter>("ACTIVE");

  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  const [completeTaskId, setCompleteTaskId] = useState<number | null>(null);

  const [visibleTaskCount, setVisibleTaskCount] = useState(TASKS_PER_PAGE);

  //Ideiglenes
  const currentWorkerId = 18;

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const taskToComplete = tasks.find((t) => t.id === completeTaskId) ?? null;

  const visibleTasks = tasks
    .filter((t) =>
      t.assignments.some(
        (assignment) => assignment.worker.id === currentWorkerId,
      ),
    )
    .filter((t) => {
      if (statusFilter === "ALL") {
        return true;
      }

      if (statusFilter === "ACTIVE") {
        return t.status === "ASSIGNED" || t.status === "REWORK";
      }

      return t.status === statusFilter;
    })
    .filter((t) => {
      if (normalizedSearch === "") {
        return true;
      }

      const values = [
        String(t.id),
        t.title,
        t.description,
        t.location.name,
        t.location.roomNumber,
        t.location.area.name,
      ];

      return values.some((value) =>
        value?.toLocaleLowerCase("hu-HU").includes(normalizedSearch),
      );
    })
    .sort((first, second) => {
      const priorityDiff = (second.priority ?? 0) - (first.priority ?? 0);

      if (priorityDiff !== 0) {
        return priorityDiff;
      }
      return (
        new Date(first.createdAt).getTime() -
        new Date(second.createdAt).getTime()
      );
    });

  function handleSearchChange(value: string) {
    setSearch(value);
    setVisibleTaskCount(TASKS_PER_PAGE);
  }

  function handleStatusFilterChange(value: MaintenanceViewFilter) {
    setStatusFilter(value);
    setVisibleTaskCount(TASKS_PER_PAGE);
  }

  const displayTasks = visibleTasks.slice(0, visibleTaskCount);

  const moreTasksExists = visibleTaskCount < visibleTasks.length;

  async function handleCompleteTask(workNote: string) {
    if (completeTaskId === null || completing) {
      return;
    }

    const taskToUpdate = tasks.find((task) => task.id === completeTaskId);

    if (!taskToUpdate) {
      return;
    }

    if (
      taskToUpdate.status !== "ASSIGNED" &&
      taskToUpdate.status !== "REWORK"
    ) {
      return;
    }

    const primaryWorker = getPrimaryMaintenanceWorker(taskToUpdate.assignments);

    if (primaryWorker?.id !== currentWorkerId) {
      return;
    }
    setCompleting(true);

    try {
      //ideiglenes api eely
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 2500);
      });

      setTasks((currentTasks) =>
        currentTasks.map((t) =>
          t.id === completeTaskId
            ? {
                ...t,
                status: "COMPLETED",
                completedAt: new Date().toISOString(),
                workNote: workNote.trim() === "" ? null : workNote.trim(),
              }
            : t,
        ),
      );
      setCompleteTaskId(null);
    } finally {
      setCompleting(false);
    }
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Karbantartói felület" />
      <PageContainer>
        <div className="row gx-3 gy-2">
          <div className="col-12 col-md">
            <SearchInput
              value={search}
              onChange={handleSearchChange}
              placeholder="Keresés..."
            />
          </div>
          <div className="col-12 col-md-4 col-lg-3">
            <select
              className="form-select h-100 shadow-sm"
              value={statusFilter}
              onChange={(e) =>
                handleStatusFilterChange(
                  e.target.value as MaintenanceViewFilter,
                )
              }
              aria-label="Feladatok szűrése státusz alapján"
            >
              <option value="ACTIVE">Aktív feladatok</option>
              <option value="ASSIGNED">Kiosztva</option>
              <option value="REWORK">Javítandó</option>
              <option value="COMPLETED">Teljesítve</option>
              <option value="APPROVED">Elfogadva</option>
              <option value="ALL">Minden feladat</option>
            </select>
          </div>
        </div>
        {visibleTasks.length > 0 ? (
          <>
            <div className="row g-3 align-items-stretch">
              {displayTasks.map((t) => (
                <div className="col-12 col-xl-6 d-flex" key={t.id}>
                  <MaintenanceCard
                    task={t}
                    currentWorkerId={currentWorkerId}
                    onOpenDetails={setSelectedTaskId}
                    onComplete={setCompleteTaskId}
                  />
                </div>
              ))}
            </div>
            {moreTasksExists && (
              <div className="d-flex justify-content-center mt-4">
                <button
                  type="button"
                  className="btn btn-outline-primary px-4"
                  onClick={() => setVisibleTaskCount((c) => c + TASKS_PER_PAGE)}
                >
                  <i className="bi bi-chevron-down me-2" aria-hidden="true"></i>
                  További feladatok
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center text-body-secondary py-5">
            <i
              className={`bi ${normalizedSearch ? "bi-search" : statusFilter !== "ALL" ? "bi-funnel" : "bi-tools"} fs-2 d-block mb-2`}
              aria-hidden="true"
            ></i>

            <p className="mb-0">
              {normalizedSearch
                ? "Nincs találat."
                : statusFilter === "ACTIVE"
                  ? "Nincs aktív feladat."
                  : statusFilter !== "ALL"
                    ? "Nincs ilyen státuszú feladat."
                    : "Nincs karbantartási feladat."}
            </p>
          </div>
        )}
      </PageContainer>

      <MaintenanceCompletePopup
        key={taskToComplete?.id ?? "closed"}
        task={taskToComplete}
        loading={completing}
        onConfirm={handleCompleteTask}
        onClose={() => {
          if (!completing) {
            setCompleteTaskId(null);
          }
        }}
      />

      <MaintenanceDetailsPopup
        key={selectedTask?.id ?? "closed"}
        task={selectedTask}
        variant="worker"
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  );
}
