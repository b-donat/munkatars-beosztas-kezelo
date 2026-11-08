import type { CleaningTaskStatus } from "./status";

export type ManagerCleaningTaskFilter =
  | "ALL"
  | "UNASSIGNED"
  | CleaningTaskStatus;
