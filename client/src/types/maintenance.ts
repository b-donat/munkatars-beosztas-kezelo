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

export type MaintenanceAssignmentRole = "PRIMARY" | "SECONDARY";

export interface MaintenanceAssignment {
  worker: MaintenanceWorker;
  role: MaintenanceAssignmentRole;
  assignedAt: string;
}

export interface MaintenanceTask {
  id: number;

  location: MaintenanceLocation;
  assignments: MaintenanceAssignment[];

  title: string;
  status: MaintenanceStatus;
  priority: number | null;
  requiresApproval: boolean;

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

  primaryWorkerId: number | null;
  secondaryWorkerIds: number[];

  priority: number | null;
  requiresApproval: boolean;
  description: string;
  managerNote: string | null;
  dueAt: string | null;
}

export function getMaintenanceStatusLabel(task: MaintenanceTask): string {
  if (task.status === "COMPLETED" && task.requiresApproval) {
    return "Ellenőrzésre vár";
  }
  return maintenanceStatusLabels[task.status];
}
