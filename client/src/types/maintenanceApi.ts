import type {
  CreateMaintenanceTaskValues,
  MaintenanceTask,
} from "./maintenance";

export type CreateMaintenanceTaskRequest = CreateMaintenanceTaskValues;

export interface AssignMaintenanceTaskRequest {
  primaryWorkerId: number;
  secondaryWorkerIds: number[];
}
export interface CompleteMaintenanceTaskRequest {
  workNote: string | null;
}
export interface ReturnMaintenanceTaskRequest {
  managerNote: string;
}

export type MaintenanceTaskResponse = MaintenanceTask;
