import { useState, useEffect, useCallback } from "react";

import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import MaintenanceCard from "../components/MaintenanceCard";
import SearchInput from "../components/SearchInput";

import type { MaintenanceStatus } from "../types/status";
import MaintenanceCompletePopup from "../components/MaintenanceCompletePopup";

import MaintenanceDetailsPopup from "../components/MaintenanceDetailsPopup";
import type { MaintenanceTask } from "../types/maintenance";

import {
  completeMaintenanceTask,
  getMyMaintenanceTasks,
} from "../api/maintenanceApi";

import { useAuth } from "../auth/authContext";

import { useNavigate } from "react-router-dom";
import { ApiError } from "../api/apiClient";

type MaintenanceViewFilter = "ACTIVE" | "ALL" | MaintenanceStatus;

const TASKS_PER_PAGE = 12;

export default function MaintenancePage() {
  const { user, clearSession } = useAuth();

  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [taskErr, setTaskErr] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  const [completing, setCompleting] = useState(false);

  const [statusFilter, setStatusFilter] =
    useState<MaintenanceViewFilter>("ACTIVE");

  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  const [completeTaskId, setCompleteTaskId] = useState<number | null>(null);

  const [visibleTaskCount, setVisibleTaskCount] = useState(TASKS_PER_PAGE);

  const userId = user?.id;

  const handleUnauthorized = useCallback(
    (err: unknown): boolean => {
      if (err instanceof ApiError && err.status === 401) {
        clearSession();

        navigate("/login", {
          replace: true,
        });

        return true;
      }
      return false;
    },
    [clearSession, navigate],
  );

  useEffect(() => {
    if (!userId) {
      return;
    }

    let active = true;

    async function loadTasks() {
      setLoadingTasks(true);
      setTaskErr(null);

      try {
        const loadedTasks = await getMyMaintenanceTasks();

        if (active) {
          setTasks(loadedTasks);
          setTaskErr(null);
        }
      } catch (err) {
        if (handleUnauthorized(err)) {
          return;
        }

        if (active) {
          setTaskErr(
            err instanceof Error
              ? err.message
              : "A karbantartási feladatok betöltése sikertelen.",
          );
        }
      } finally {
        if (active) {
          setLoadingTasks(false);
        }
      }
    }
    void loadTasks();

    return () => {
      active = false;
    };
  }, [userId, handleUnauthorized]);

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const taskToComplete = tasks.find((t) => t.id === completeTaskId) ?? null;

  const visibleTasks = tasks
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
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime()
      );
    });

  function handleSearchChange(value: string) {
    setSearch(value);
    setActionErr(null);
    setVisibleTaskCount(TASKS_PER_PAGE);
  }

  function handleStatusFilterChange(value: MaintenanceViewFilter) {
    setStatusFilter(value);
    setActionErr(null);
    setVisibleTaskCount(TASKS_PER_PAGE);
  }

  const displayTasks = visibleTasks.slice(0, visibleTaskCount);

  const moreTasksExists = visibleTaskCount < visibleTasks.length;

  async function handleCompleteTask(taskId: number, workNote: string) {
    if (completing) {
      return;
    }
    const task = tasks.find((item) => item.id === taskId) ?? null;

    if (!task || (task.status !== "ASSIGNED" && task.status !== "REWORK")) {
      setActionErr("A feladat nem jelenthető készre.");
      return;
    }

    if (!userId) {
      setActionErr("Bejelentkezés szükséges.");
      return;
    }

    const isPrimaryWorker = task.assignments.some(
      (assignment) =>
        assignment.worker.id === userId && assignment.role === "PRIMARY",
    );

    if (!isPrimaryWorker) {
      setActionErr("Csak a felelős karbantartó jelentheti készre a feladatot.");
      return;
    }

    const normalizedWorkNote = workNote.trim();

    if (task.status === "REWORK" && normalizedWorkNote.length < 5) {
      setActionErr("Röviden írd le, milyen javítást végeztél el.");
      return;
    }

    setCompleting(true);
    setActionErr(null);

    try {
      const completedTask = await completeMaintenanceTask(taskId, {
        workNote: normalizedWorkNote || null,
      });

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item.id === completedTask.id ? completedTask : item,
        ),
      );

      setCompleteTaskId(null);
      setSelectedTaskId(null);
      setVisibleTaskCount(TASKS_PER_PAGE);
    } catch (err) {
      if (handleUnauthorized(err)) {
        return;
      }

      setActionErr(
        err instanceof Error
          ? err.message
          : "A karbantartási feladat befejezése sikertelen.",
      );

      try {
        const refreshedTasks = await getMyMaintenanceTasks();
        setTasks(refreshedTasks);
        setTaskErr(null);
      } catch (refreshErr) {
        if (handleUnauthorized(refreshErr)) {
          return;
        }
        setTaskErr(
          "A feladatlista frissítése sikertelen. Töltsd újra az oldalt.",
        );
      }
    } finally {
      setCompleting(false);
    }
  }

  if (!userId) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div
          className="spinner-border text-primary"
          role="status"
          aria-label="Felhasználó betöltése"
        />
      </div>
    );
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
        {actionErr && (
          <div
            className="alert alert-danger alert-dismissible fade show mt-3 d-flex align-items-center justify-content-center"
            role="alert"
          >
            <div className="d-flex align-items-center text-center">
              <i
                className="bi bi-exclamation-triangle-fill me-2"
                aria-hidden="true"
              />
              <span> {actionErr}</span>
            </div>
            <button
              type="button"
              className="btn-close"
              aria-label="Bezárás"
              onClick={() => setActionErr(null)}
            />
          </div>
        )}

        {loadingTasks ? (
          <div className="text-center py-5">
            <div
              className="spinner-border text-primary"
              role="status"
              aria-label="Betöltés"
            ></div>
            <p className="text-body-secondary mt-2 mb-0">
              Karbantartói feladatok betöltése...
            </p>
          </div>
        ) : taskErr ? (
          <div className="alert alert-danger" role="alert">
            <i
              className="bi bi-exclamation-triangle-fill me-2"
              aria-hidden="true"
            />
            {taskErr}
          </div>
        ) : visibleTasks.length > 0 ? (
          <>
            <div className="row g-3 align-items-stretch">
              {displayTasks.map((t) => (
                <div className="col-12 col-xl-6 d-flex" key={t.id}>
                  <MaintenanceCard
                    task={t}
                    currentWorkerId={userId}
                    onOpenDetails={(taskId) => {
                      setActionErr(null);
                      setCompleteTaskId(null);
                      setSelectedTaskId(taskId);
                    }}
                    onComplete={(taskId) => {
                      setActionErr(null);
                      setSelectedTaskId(null);
                      setCompleteTaskId(taskId);
                    }}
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
        onConfirm={(workNote) => {
          if (taskToComplete) {
            void handleCompleteTask(taskToComplete.id, workNote);
          }
        }}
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
