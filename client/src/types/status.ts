export type CleaningTaskStatus =
  | "PENDING"
  | "RECLEAN"
  | "COMPLETED"
  | "APPROVED"
  | "DELETED";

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
