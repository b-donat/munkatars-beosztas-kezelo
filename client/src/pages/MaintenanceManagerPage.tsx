import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import SearchInput from "../components/SearchInput";
import MaintenanceDetailsPopup from "../components/MaintenanceDetailsPopup";
import MaintenanceAssignPopup from "../components/MaintenanceAssignPopup";
import MaintenanceCard from "../components/MaintenanceCard";
import MaintenanceTaskCreatePopup from "../components/MaintenanceTaskCreatePopup";
import ConfirmPopup from "../components/ConfirmPopup";

import {
  getMaintenanceTasks,
  getMaintenanceLocations,
  getMaintenanceWorkers,
} from "../api/maintenanceApi";

import { formatMaintenanceWorker } from "../utils/maintenanceFormat";

import { useState, useEffect } from "react";
import type { MaintenanceStatus } from "../types/status";
import type {
  CreateMaintenanceTaskValues,
  MaintenanceLocation,
  MaintenanceTask,
  MaintenanceWorker,
} from "../types/maintenance";

type MaintenanceManagerStatusFilter =
  | "ALL"
  | "REVIEW_REQUIRED"
  | "CLOSED"
  | "CANCELLED"
  | "INCOMING"
  | "ASSIGNED"
  | "REWORK";

const maintenanceManagerStatusOrder: Record<MaintenanceStatus, number> = {
  COMPLETED: 0,
  INCOMING: 1,
  REWORK: 2,
  ASSIGNED: 3,
  APPROVED: 4,
  CANCELLED: 5,
};

export default function MaintenanceManagerPage() {
  const [search, setSearch] = useState("");

  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [locations, setLocations] = useState<MaintenanceLocation[]>([]);
  const [workers, setWorkers] = useState<MaintenanceWorker[]>([]);

  const [loadingTasks, setLoadingTasks] = useState(true);
  const [taskErr, setTaskErr] = useState<string | null>(null);

  const [createTaskPopupOpen, setCreateTaskPopupOpen] = useState(false);

  const [creating, setCreating] = useState(false);

  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  const [assignTaskId, setAssignTaskId] = useState<number | null>(null);

  const [assigning, setAssigning] = useState(false);

  const [cancelTaskId, setCancelTaskId] = useState<number | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const [statusFilter, setStatusFilter] =
    useState<MaintenanceManagerStatusFilter>("ALL");

  const [inspecting, setInspecting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadMaintenanceData() {
      setLoadingTasks(true);
      setTaskErr(null);

      try {
        const [loadedTasks, loadedLocations, loadedWorkers] = await Promise.all(
          [
            getMaintenanceTasks(),
            getMaintenanceLocations(),
            getMaintenanceWorkers(),
          ],
        );

        if (active) {
          setTasks(loadedTasks);
          setLocations(loadedLocations);
          setWorkers(loadedWorkers);
        }
      } catch (err) {
        if (active) {
          setTaskErr(
            err instanceof Error
              ? err.message
              : "Nem sikerült betölteni a karbantartási adatokat.",
          );
        }
      } finally {
        if (active) {
          setLoadingTasks(false);
        }
      }
    }
    void loadMaintenanceData();
    return () => {
      active = false;
    };
  }, []);

  const taskToAssign = tasks.find((t) => t.id === assignTaskId) ?? null;

  const taskToCancel = tasks.find((task) => task.id === cancelTaskId) ?? null;

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  const visibleTasks = tasks
    .filter((t) => {
      switch (statusFilter) {
        case "ALL":
          return true;

        case "REVIEW_REQUIRED":
          return t.status === "COMPLETED" && t.requiresApproval;

        case "INCOMING":
          return t.status === "INCOMING";

        case "ASSIGNED":
          return t.status === "ASSIGNED";

        case "REWORK":
          return t.status === "REWORK";

        case "CLOSED":
          return (
            t.status === "APPROVED" ||
            (t.status === "COMPLETED" && !t.requiresApproval)
          );
        case "CANCELLED":
          return t.status === "CANCELLED";
      }
    })

    .filter((t) => {
      if (normalizedSearch === "") {
        return true;
      }
      const workerNames = t.assignments
        .map((assignment) => formatMaintenanceWorker(assignment.worker))
        .join(" ");

      const values = [
        String(t.id),
        t.title,
        t.location.area.name,
        t.location.name,
        t.description,
        t.location.roomNumber,
        workerNames,
      ];

      return values.some((v) =>
        v?.toLocaleLowerCase("hu-HU").includes(normalizedSearch),
      );
    })
    .sort((first, second) => {
      const firstNeedsInspection =
        first.status === "COMPLETED" && first.requiresApproval;

      const secondNeedsInspection =
        second.status === "COMPLETED" && second.requiresApproval;

      if (firstNeedsInspection !== secondNeedsInspection) {
        return firstNeedsInspection ? -1 : 1;
      }

      const statusDiff =
        maintenanceManagerStatusOrder[first.status] -
        maintenanceManagerStatusOrder[second.status];

      if (statusDiff !== 0) {
        return statusDiff;
      }
      return (second.priority ?? 0) - (first.priority ?? 0);
    });

  async function handleApproveTask(taskId: number) {
    if (inspecting) {
      return;
    }

    const task = tasks.find((item) => item.id === taskId);

    if (!task || task.status !== "COMPLETED" || !task.requiresApproval) {
      return;
    }
    setInspecting(true);

    try {
      //Ide jön majd az api
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 2500);
      });

      const now = new Date().toISOString();

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item.id === taskId
            ? {
                ...item,
                status: "APPROVED",
                inspectedAt: now,
              }
            : item,
        ),
      );

      setSelectedTaskId(null);
    } finally {
      setInspecting(false);
    }
  }

  async function handleReturnToRework(taskId: number, managerNote: string) {
    if (inspecting) {
      return;
    }
    const normalizedManagerNote = managerNote.trim();

    if (normalizedManagerNote === "") {
      return;
    }
    const task = tasks.find((item) => item.id === taskId);

    if (!task || task.status !== "COMPLETED" || !task.requiresApproval) {
      return;
    }
    setInspecting(true);
    try {
      //Ide jön majd az api
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 2500);
      });
      const now = new Date().toISOString();

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item.id === taskId
            ? {
                ...item,
                status: "REWORK",
                managerNote: normalizedManagerNote,
                inspectedAt: now,
                completedAt: null,
              }
            : item,
        ),
      );
      setSelectedTaskId(null);
    } finally {
      setInspecting(false);
    }
  }

  async function handleAssignTask(
    taskId: number,
    primaryWorkerId: number,
    secondaryWorkerIds: number[],
  ) {
    if (assigning) {
      return;
    }

    const task = tasks.find((item) => item.id === taskId);

    if (!task || task.status !== "INCOMING") {
      return;
    }

    const primaryWorker =
      workers.find((worker) => worker.id === primaryWorkerId) ?? null;

    if (!primaryWorker) {
      return;
    }

    const secondaryWorkers = workers.filter(
      (worker) =>
        secondaryWorkerIds.includes(worker.id) && worker.id !== primaryWorkerId,
    );
    setAssigning(true);

    try {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 2500);
      });

      const now = new Date().toISOString();

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item.id === taskId
            ? {
                ...item,
                status: "ASSIGNED",
                assignedAt: now,
                assignments: [
                  {
                    worker: primaryWorker,
                    role: "PRIMARY" as const,
                    assignedAt: now,
                  },
                  ...secondaryWorkers.map((worker) => ({
                    worker,
                    role: "SECONDARY" as const,
                    assignedAt: now,
                  })),
                ],
              }
            : item,
        ),
      );

      setAssignTaskId(null);
    } finally {
      setAssigning(false);
    }
  }

  async function handleCancelTask() {
    if (cancelTaskId === null || cancelling) {
      return;
    }

    const taskId = cancelTaskId;

    const task = tasks.find((item) => item.id === taskId);

    if (
      !task ||
      (task.status !== "INCOMING" &&
        task.status !== "ASSIGNED" &&
        task.status !== "REWORK")
    ) {
      setCancelTaskId(null);
      return;
    }
    setCancelling(true);

    try {
      //Itt lesz majd egy api
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 2500);
      });

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item.id === taskId
            ? {
                ...item,
                status: "CANCELLED",
              }
            : item,
        ),
      );
      setCancelTaskId(null);
      setSelectedTaskId(null);
      setAssignTaskId(null);
    } finally {
      setCancelling(false);
    }
  }

  async function handleCreateTask(values: CreateMaintenanceTaskValues) {
    if (creating) {
      return;
    }
    const selectedLocation = locations.find((l) => l.id === values.locationId);

    if (!selectedLocation) {
      return;
    }
    const selectedPrimaryWorker =
      values.primaryWorkerId === null
        ? null
        : (workers.find((worker) => worker.id === values.primaryWorkerId) ??
          null);

    const selectedSecondaryWorkers = workers.filter(
      (worker) =>
        values.secondaryWorkerIds.includes(worker.id) &&
        worker.id !== values.primaryWorkerId,
    );

    if (values.primaryWorkerId !== null && selectedPrimaryWorker === null) {
      return;
    }

    if (selectedPrimaryWorker === null && selectedSecondaryWorkers.length > 0) {
      return;
    }
    setCreating(true);

    try {
      //Ide jön az api
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 2500);
      });

      setTasks((currentTasks) => {
        const nextId =
          currentTasks.length > 0
            ? Math.max(...currentTasks.map((t) => t.id)) + 1
            : 1;

        const now = new Date().toISOString();

        const assignments =
          selectedPrimaryWorker === null
            ? []
            : [
                {
                  worker: selectedPrimaryWorker,
                  role: "PRIMARY" as const,
                  assignedAt: now,
                },
                ...selectedSecondaryWorkers.map((worker) => ({
                  worker,
                  role: "SECONDARY" as const,
                  assignedAt: now,
                })),
              ];

        return [
          {
            id: nextId,
            title: values.title,
            location: selectedLocation,
            assignments,
            status: selectedPrimaryWorker === null ? "INCOMING" : "ASSIGNED",

            priority: values.priority,
            requiresApproval: values.requiresApproval,
            description: values.description,
            managerNote: values.managerNote,
            workNote: null,

            createdAt: now,
            dueAt:
              values.dueAt === null
                ? null
                : new Date(values.dueAt).toISOString(),
            assignedAt: selectedPrimaryWorker === null ? null : now,
            completedAt: null,
            inspectedAt: null,
          },
          ...currentTasks,
        ];
      });

      setCreateTaskPopupOpen(false);
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Karbantartásvezetői felület" />
      <PageContainer>
        <div className="d-flex justify-content-end">
          <button
            type="button"
            className="btn btn-primary"
            disabled={
              inspecting || creating || assigning || cancelling || loadingTasks
            }
            onClick={() => {
              setSelectedTaskId(null);
              setAssignTaskId(null);
              setCancelTaskId(null);
              setCreateTaskPopupOpen(true);
            }}
          >
            <i className="bi bi-plus-lg me-1" aria-hidden="true"></i>
            Új feladat
          </button>
        </div>

        <div className="row gx-3 gy-2">
          <div className="col-12 col-md">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Feladat, helyszín vagy a karbantartó keresése..."
            />
          </div>

          <div className="col-12 col-md-4 col-lg-3">
            <select
              value={statusFilter}
              className="form-select shadow-sm h-100"
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as MaintenanceManagerStatusFilter,
                )
              }
              aria-label="Szűrés karbantartási feladatra státusz alapján"
            >
              <option value="ALL">Minden feladat</option>
              <option value="REVIEW_REQUIRED">Ellenőrzésre vár</option>
              <option value="INCOMING">Beérkezett</option>
              <option value="ASSIGNED">Kiosztva</option>
              <option value="REWORK">Javítandó</option>
              <option value="CLOSED">Lezárt</option>
              <option value="CANCELLED">Törölve</option>
            </select>
          </div>
        </div>

        <div className="d-flex align-items-center justify-content-between px-1">
          <h2 className="h5 mb-0">Karbantartási feladatok</h2>
          <span className="text-body-secondary">
            {loadingTasks ? "Betöltés..." : `${visibleTasks.length} feladat`}
          </span>
        </div>

        {loadingTasks ? (
          <div className="text-center py-5">
            <div
              className="spinner-border text-primary"
              aria-label="Karbantartási feladatok betöltése"
              role="status"
            />
            <p className="text-body-secondary mt-2 mb-0">
              Karbantartási feladatok betöltése...
            </p>
          </div>
        ) : taskErr ? (
          <div className="alert alert-danger" role="alert">
            <i
              className="bi bi-exclamation-triangle-fill me-2"
              aria-hidden="true"
            ></i>
            {taskErr}
          </div>
        ) : visibleTasks.length > 0 ? (
          <div className="row g-3 align-items-stretch">
            {visibleTasks.map((t) => (
              <div className="col-12 col-xl-6 d-flex" key={t.id}>
                <MaintenanceCard
                  task={t}
                  variant="manager"
                  onOpenDetails={(taskId) => {
                    setCreateTaskPopupOpen(false);
                    setAssignTaskId(null);
                    setCancelTaskId(null);
                    setSelectedTaskId(taskId);
                  }}
                  onAssign={(taskId) => {
                    setSelectedTaskId(null);
                    setCancelTaskId(null);
                    setAssignTaskId(taskId);
                  }}
                  onCancel={(taskId) => {
                    setSelectedTaskId(null);
                    setAssignTaskId(null);
                    setCancelTaskId(taskId);
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-body-secondary py-5">
            <i
              className={` bi ${normalizedSearch ? "bi-search" : statusFilter !== "ALL" ? "bi-funnel" : "bi-tools"} fs-2 d-block mb-2`}
              aria-hidden="true"
            />

            <p className="mb-0">
              {normalizedSearch
                ? "Nincs találat."
                : statusFilter !== "ALL"
                  ? "Nincs ilyen státuszú feladat."
                  : "Nincs karbantartási feladat."}
            </p>
          </div>
        )}
      </PageContainer>

      {createTaskPopupOpen && (
        <MaintenanceTaskCreatePopup
          open
          loading={creating}
          locations={locations}
          workers={workers}
          onCreate={handleCreateTask}
          onClose={() => {
            if (!creating) {
              setCreateTaskPopupOpen(false);
            }
          }}
        />
      )}

      <MaintenanceAssignPopup
        key={taskToAssign?.id ?? "closed"}
        task={taskToAssign}
        workers={workers}
        loading={assigning}
        onAssign={handleAssignTask}
        onClose={() => {
          if (!assigning) {
            setAssignTaskId(null);
          }
        }}
      />

      <ConfirmPopup
        open={taskToCancel !== null}
        loading={cancelling}
        title="Feladat törlése"
        message={
          taskToCancel
            ? `Biztosan törölni szeretnéd a(z) #${taskToCancel.id} '${taskToCancel.title}' feladatot?`
            : ""
        }
        confText="Törlés"
        cancText="Mégse"
        loadingText="Törlés..."
        confVariant="danger"
        onConfirm={handleCancelTask}
        onClose={() => {
          if (!cancelling) {
            setCancelTaskId(null);
          }
        }}
      />

      <MaintenanceDetailsPopup
        key={selectedTask?.id ?? "closed"}
        task={selectedTask}
        variant="manager"
        loading={inspecting}
        onClose={() => {
          if (!inspecting) {
            setSelectedTaskId(null);
          }
        }}
        onApprove={handleApproveTask}
        onReturnToRework={handleReturnToRework}
      />
    </div>
  );
}
