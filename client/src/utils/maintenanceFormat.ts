import type {
  MaintenanceAssignment,
  MaintenanceLocation,
  MaintenanceWorker,
} from "../types/maintenance";

export function getPrimaryMaintenanceWorker(
  assignments: MaintenanceAssignment[],
): MaintenanceWorker | null {
  return (
    assignments.find((assignment) => assignment.role === "PRIMARY")
      ?.worker ?? null
  );
}

export function getSecondaryMaintenanceWorkers(
  assignments: MaintenanceAssignment[],
): MaintenanceWorker[] {
  return assignments
    .filter((assignment) => assignment.role === "SECONDARY")
    .map((assignment) => assignment.worker);
}

export function formatMaintenanceWorker(
  worker: MaintenanceWorker | null,
): string {
  return worker ? `${worker.lastName} ${worker.firstName}` : "Nincs kiosztva";
}

export function formatMaintenanceWorkers(workers: MaintenanceWorker[]): string {
  if (workers.length === 0) {
    return "Nincs további karbantartó";
  }

  return workers
    .map((worker) => `${worker.lastName} ${worker.firstName}`)
    .join(", ");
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
    return "bg-warning-subtle text-warning-emphasis";
  }
  return "bg-body-secondary text-body-emphasis";
}