import { useState } from "react";
import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import { initialMaintenanceTasks } from "../data/mockMaintenance";
import type { MaintenanceStatus } from "../types/status";

export default function MaintenancePage() {
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState(initialMaintenanceTasks);

  const [statusFilter, setStatusFilter] = useState<MaintenanceStatus | "ALL">(
    "ALL",
  );
  const [selectableTaskIds, setSelectedTaskIds] = useState<number | null>(null);

  const selectedTasks = tasks.find((t) => t.id === selectableTaskIds) ?? null;

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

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

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Karbantartói felület" />
      <PageContainer>
        <div></div>
      </PageContainer>
    </div>
  );
}
