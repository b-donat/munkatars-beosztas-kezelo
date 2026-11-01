import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import SearchInput from "../components/SearchInput";
import MaintenanceDetailsPopup from "../components/MaintenanceDetailsPopup";

import MaintenanceCard from "../components/MaintenanceCard";
import MaintenanceTaskCreatePopup from "../components/MaintenanceTaskCreatePopup";

import { formatMaintenanceWorker } from "../utils/maintenanceFormat";

import { useState } from "react";
import { initialMaintenanceTasks } from "../data/mockMaintenance";
import type { MaintenanceStatus } from "../types/status";
import type {
  CreateMaintenanceTaskValues,
  MaintenanceLocation,
  MaintenanceWorker,
} from "../types/maintenance";

type MaintenanceManagerStatusFilter = "ALL" | MaintenanceStatus;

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
  const [tasks, setTasks] = useState(initialMaintenanceTasks);
  const [createTaskPopupOpen, setCreateTaskPopupOpen] = useState(false);

  const [creating, setCreating] = useState(false);

  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] =
    useState<MaintenanceManagerStatusFilter>("ALL");

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  const locations: MaintenanceLocation[] = Array.from(
    new Map(tasks.map((t) => [t.location.id, t.location])).values(),
  );

  const workers: MaintenanceWorker[] = Array.from(
    new Map(
      tasks
        .flatMap((task) =>
          task.assignments.map((assignment) => assignment.worker),
        )
        .map((worker) => [worker.id, worker]),
    ).values(),
  );

  const visibleTasks = tasks
    .filter((t) => {
      if (statusFilter === "ALL") {
        return true;
      }

      return t.status === statusFilter;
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
      const statusDiff =
        maintenanceManagerStatusOrder[first.status] -
        maintenanceManagerStatusOrder[second.status];

      if (statusDiff !== 0) {
        return statusDiff;
      }
      return (second.priority ?? 0) - (first.priority ?? 0);
    });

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
            onClick={() => {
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
              <option value="INCOMING">Beérkezett</option>
              <option value="ASSIGNED">Kiosztva</option>
              <option value="COMPLETED">Ellenőrzésre vár</option>
              <option value="REWORK">Javítandó</option>
              <option value="APPROVED">Elfogadva</option>
              <option value="CANCELLED">Törölve</option>
            </select>
          </div>
        </div>

        <div className="d-flex align-items-center justify-content-between px-1">
          <h2 className="h5 mb-0">Karbantartási feladatok</h2>
          <span className="text-body-secondary">
            {visibleTasks.length} feladat
          </span>
        </div>

        {visibleTasks.length > 0 ? (
          <div className="row g-3 align-items-stretch">
            {visibleTasks.map((t) => (
              <div className="col-12 col-xl-6 d-flex" key={t.id}>
                <MaintenanceCard
                  task={t}
                  variant="manager"
                  onOpenDetails={setSelectedTaskId}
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

      <MaintenanceDetailsPopup
        task={selectedTask}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  );
}
