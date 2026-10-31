import type { MaintenanceStatus } from "./status";

export const maintenanceStatusLabels: Record<MaintenanceStatus, string> = {
  INCOMING: "Beérkezett",
  ASSIGNED: "Kiosztva",
  COMPLETED: "Teljesítve",
  REWORK: "Javítandó",
  APPROVED: "Elfogadva",
  CANCELLED: "Törölve",
};

export interface MaintenanceLocation {
  id: number;
  name: string;
  roomNumber: string | null;
  area: { id: number; name: string };
}

export interface MaintenanceWorker {
  id: number;
  firstName: string;
  lastName: string;
}

export interface MaintenanceTask {
  id: number;

  location: MaintenanceLocation;
  maintenanceWorker: MaintenanceWorker | null;

  title: string;
  status: MaintenanceStatus;
  priority: number | null;

  description: string;
  workNote: string | null;
  managerNote: string | null;

  createdAt: string;
  dueAt: string | null;
  assignedAt: string | null;
  completedAt: string | null;
  inspectedAt: string | null;
}

export interface CreateMaintenanceTaskValues {
  title: string;
  locationId: number;
  maintenanceWorkerId: number | null;
  priority: number | null;
  description: string;
  managerNote: string | null;
  dueAt: string | null;
}
