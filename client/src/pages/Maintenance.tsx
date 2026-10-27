import { useState } from "react";

import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import MaintenanceCard from "../components/MaintenanceCard";
import SearchInput from "../components/SearchInput";

import { initialMaintenanceTasks } from "../data/mockMaintenance";
import type { MaintenanceStatus } from "../types/status";
import ConfirmPopup from "../components/ConfirmPopup";

import MaintenanceDetailsPopup from "../components/MaintenanceDetailsPopup";

export default function MaintenancePage() {
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState(initialMaintenanceTasks);

  const [statusFilter, setStatusFilter] = useState<MaintenanceStatus | "ALL">(
    "ALL",
  );
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  const [completeTaskId, setCompleteTaskId] = useState<number | null>(null);

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const taskToComplete = tasks.find((t) => t.id === completeTaskId) ?? null;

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

      const values = [
        String(t.id),
        t.title,
        t.description,
        t.location.name,
        t.location.roomNumber,
        t.location.area.name,
        t.maintenanceWorker?.firstName,
        t.maintenanceWorker?.lastName,
      ];

      return values.some((value) =>
        value?.toLocaleLowerCase("hu-HU").includes(normalizedSearch),
      );
    })
    .sort((first, second) => {
      const priortyDiff = (second.priority ?? 0) - (first.priority ?? 0);

      if (priortyDiff !== 0) {
        return priortyDiff;
      }
      return (
        new Date(first.createdAt).getTime() -
        new Date(second.createdAt).getTime()
      );
    });

  function handleCompleteTask() {
    if (completeTaskId === null) {
      return;
    }
    setTasks((currentTasks) =>
      currentTasks.map((t) =>
        t.id === completeTaskId
          ? { ...t, status: "COMPLETED", completedAt: new Date().toISOString() }
          : t,
      ),
    );

    setCompleteTaskId(null);
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Karbantartói felület" />
      <PageContainer>
        <div className="d-flex align-items-center justify-content-between">
          <h2 className="h5 mb-0">Karbantartási feladatok</h2>

          <span className="text-body-secondary fw-semibold">
            {visibleTasks.length} feladat
          </span>
        </div>
        <div className="row gx-3 gy-2">
          <div className="col-12 col-md">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Keresés..."
            />
          </div>
          <div className="col-12 col-md-4 col-lg-3">
            <select
              className="form-select h-100 shadow-sm"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as MaintenanceStatus | "ALL")
              }
              aria-label="Feladatok szűrése státusz alapján"
            >
              <option value="ALL">Minden státusz</option>
              <option value="INCOMING">Beérkezett</option>
              <option value="ASSIGNED">Kiosztva</option>
              <option value="COMPLETED">Teljesítve</option>
              <option value="REWORK">Javítandó</option>
              <option value="APPROVED">Elfogadva</option>
              <option value="CANCELLED">Törölve</option>
            </select>
          </div>
        </div>
        {visibleTasks.length > 0 ? (
          <div className="d-flex flex-column gap-3">
            {visibleTasks.map((t) => (
              <MaintenanceCard
                key={t.id}
                task={t}
                onOpenDetails={setSelectedTaskId}
                onComplete={setCompleteTaskId}
              />
            ))}
          </div>
        ) : (
          <div className="text-center text-body-secondary py-5">
            <i
              className={`bi ${normalizedSearch ? "bi-search" : statusFilter !== "ALL" ? "bi-funnel" : "bi-tools"} fs-2 d-block mb-2`}
              aria-hidden="true"
            ></i>

            <p className="mb-0">
              {normalizedSearch
                ? "Nincs találat"
                : statusFilter !== "ALL"
                  ? "Nincs ilyen státuszú feladat"
                  : "Nincs karbantartási feladat"}
            </p>
          </div>
        )}
      </PageContainer>

      <ConfirmPopup
        open={taskToComplete !== null}
        title="Feladat készre jelentése"
        message={
          taskToComplete
            ? `Biztosan készre jelented a(z) #${taskToComplete.id} számú feladatot?`
            : ""
        }
        confText="Igen, kész"
        cancText="Mégse"
        loading={false}
        onConfirm={handleCompleteTask}
        onClose={() => setCompleteTaskId(null)}
      />

      <MaintenanceDetailsPopup
        onClose={() => setSelectedTaskId(null)}
        task={selectedTask}
      />
    </div>
  );
}
