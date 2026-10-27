export type MaintenanceStatus =
  | "INCOMING"
  | "ASSIGNED"
  | "COMPLETED"
  | "REWORK"
  | "APPROVED"
  | "CANCELLED";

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
  priority: number;

  description: string;
  workNote: string | null;
  managerNote: string | null;

  createdAt: string;
  dueAt: string | null;
  assignedAt: string | null;
  completedAt: string | null;
  inspectedAt: string | null;
}
