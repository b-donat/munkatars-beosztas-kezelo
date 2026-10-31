import type { MaintenanceTask } from "../types/maintenance";

type MaintenanceLocation = MaintenanceTask["location"];
type MaintenanceWorker = MaintenanceTask["maintenanceWorker"];

export function formatMaintenanceWorker(worker: MaintenanceWorker): string {
  return worker ? `${worker.lastName} ${worker.lastName}` : "Nincs kisztva";
}

export function formatMaintenanceLocation(
  location: MaintenanceLocation,
): string {
  return [
    location.area.name,
    location.name,
    location.roomNumber ? `${location.roomNumber}. helyiség` : null,
  ]
    .filter(Boolean)
    .join(" - ");
}

export function getMaintenancePriorityClass(priority: number | null): string {
  if (priority !== null && priority >= 6) {
    return "bg-danger-subtle text-danger-emphasis";
  }

  if (priority !== null && priority >= 4) {
    return "bg-warning-suubtle text-warning-emphasis";
  }
  return "bg-body-secondary text-body-emphasis";
}
