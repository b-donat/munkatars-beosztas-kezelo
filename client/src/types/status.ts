export type ClesningTaskStatus =
  | "PENDING"
  | "COMPLEDTED"
  | "APPROVED"
  | "RECLEAN";

export type TransportStatus =
  | "INCOMING"
  | "ASSIGNED"
  | "COMPLETED"
  | "CANCELLED";

export type MaintenanceStatus =
  | "INCOMING"
  | "ASSIGNED"
  | "COMPLETED"
  | "REWORK"
  | "APPROVED"
  | "CANCELLED";

export type AppStatus =
  | ClesningTaskStatus
  | TransportStatus
  | MaintenanceStatus;
