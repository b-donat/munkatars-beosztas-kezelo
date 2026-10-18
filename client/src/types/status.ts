export type CleaningTaskStatus =
  | "PENDING"
  | "COMPLETED"
  | "APPROVED"
  | "RECLEAN";

export type TransportStatus = "PLANNED" | "COMPLETED" | "CANCELLED";

export type MaintenanceStatus =
  | "INCOMING"
  | "ASSIGNED"
  | "COMPLETED"
  | "REWORK"
  | "APPROVED"
  | "CANCELLED";

export type AppStatus =
  | CleaningTaskStatus
  | TransportStatus
  | MaintenanceStatus;
