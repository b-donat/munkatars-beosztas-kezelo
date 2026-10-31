import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import SearchInput from "../components/SearchInput";
import MaintenanceDetailsPopup from "../components/MaintenanceDetailsPopup";

import MaintenanceCard from "../components/MaintenanceCard";
import { formatMaintenanceWorker } from "../utils/maintenanceFormat";

import { useState } from "react";
import { initialMaintenanceTasks } from "../data/mockMaintenance";
import type { MaintenanceStatus } from "../types/status";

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
  const [tasks] = useState(initialMaintenanceTasks);

  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] =
    useState<MaintenanceManagerStatusFilter>("ALL");

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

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
      const workerName = formatMaintenanceWorker(t.maintenanceWorker);

      const values = [
        String(t.id),
        t.title,
        t.location.area.name,
        t.location.name,
        t.description,
        t.location.roomNumber,
        workerName,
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

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Karbantartásvezetői felület" />
      <PageContainer>
        <div className="d-flex justify-content-end">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              console.log("popup");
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

      <MaintenanceDetailsPopup
        task={selectedTask}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  );
}
