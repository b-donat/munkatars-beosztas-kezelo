import { request } from "./apiClient";

import type { Area } from "../types/area";
import type { CleaningTaskStatus } from "../types/status";

const CLEANING_API_BASE_URL = "/api/cleaning";
const CLEANING_API_URL = `${CLEANING_API_BASE_URL}/tasks`;
const CLEANING_ROUTINES_API_URL = `${CLEANING_API_BASE_URL}/routines`;
const CLEANING_INSPECTION_API_URL = `${CLEANING_API_BASE_URL}/inspection/tasks`;

export interface CreateCleaningTaskRequest {
  title?: string;
  locationId: number;
  cleanerId: number | null;
  taskDate: string;
}

export interface CreatedCleaningTask {
  id: number;
  title: string | null;
  taskDate: string;
  status: CleaningTaskStatus;
  isGlobal: boolean;

  location: {
    id: number;
    name: string;
    roomNumber: string | null;
    area: {
      id: number;
      name: string;
    };
  };

  cleaner: {
    id: number;
    firstName: string;
    lastName: string;
  } | null;
}

export interface CleaningInspectionTask {
  id: number;
  title: string | null;
  locationName: string;
  taskDate: string;
  area: {
    id: number;
    name: string;
  };
  cleaner: {
    id: number;
    firstName: string;
    lastName: string;
  } | null;
  cleanedAt: string | null;
  cleanerComment: string | null;
}

export interface CleaningCleanerOption {
  id: number;
  firstName: string;
  lastName: string;
}

export interface CleaningLocationOption {
  id: number;
  name: string;
}

export interface CleaningLocationGroup {
  id: number;
  name: string;
  locations: CleaningLocationOption[];
}

export interface ManagerCleaningTask {
  id: number;
  title: string | null;
  taskDate: string;
  status: CleaningTaskStatus;
  isGlobal: boolean;

  location: {
    id: number;
    name: string;
    roomNumber: string | null;
  };

  locationName: string;

  area: {
    id: number;
    name: string;
  };

  cleaner: {
    id: number;
    firstName: string;
    lastName: string;
  } | null;

  inspectorComment: string | null;
  cleanerComment: string | null;
}

export interface UpdateCleaningTaskRequest {
  title: string | null;
  taskDate: string;
  locationId: number;
  cleanerId: number | null;
  status: CleaningTaskStatus;
  statusChangeReason?: string;
}

export type CleaningRoutineType = "DAILY" | "WEEKLY";

export interface RoutineCleaningTask {
  id: number;
  title: string | null;
  routineType: CleaningRoutineType;
  cleaningTime: string | null;
  weekdays: number[];
  isActive: boolean;

  location: {
    id: number;
    name: string;
    roomNumber: string | null;
    area: {
      id: number;
      name: string;
    };
  };

  cleaner: {
    id: number;
    firstName: string;
    lastName: string;
  } | null;
}

export interface CreateRoutineCleaningTaskRequest {
  locationId: number;
  cleanerId: number | null;
  title: string | null;
  routineType: CleaningRoutineType;
  cleaningTime: string | null;
  weekdays: number[];
}

export interface UpdateRoutineCleaningTaskRequest {
  locationId: number;
  cleanerId: number | null;
  title: string | null;
  routineType: CleaningRoutineType;
  cleaningTime: string | null;
  weekdays: number[];
  isActive: boolean;
}

export interface GenerateRoutineCleaningTasksResult {
  createdCount: number;
}

export function createCleaningTask(
  values: CreateCleaningTaskRequest,
): Promise<CreatedCleaningTask> {
  return request<CreatedCleaningTask>(CLEANING_API_URL, {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export function updateRoutineCleaningTask(
  routineId: number,
  values: UpdateRoutineCleaningTaskRequest,
): Promise<RoutineCleaningTask> {
  return request<RoutineCleaningTask>(
    `${CLEANING_ROUTINES_API_URL}/${routineId}`,
    {
      method: "PATCH",
      body: JSON.stringify(values),
    },
  );
}

export function createRoutineCleaningTask(
  values: CreateRoutineCleaningTaskRequest,
): Promise<RoutineCleaningTask> {
  return request<RoutineCleaningTask>(CLEANING_ROUTINES_API_URL, {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export function updateCleaningTask(
  taskId: number,
  values: UpdateCleaningTaskRequest,
): Promise<ManagerCleaningTask> {
  return request<ManagerCleaningTask>(`${CLEANING_API_URL}/${taskId}`, {
    method: "PATCH",
    body: JSON.stringify(values),
  });
}

export function deleteCleaningTask(taskId: number): Promise<void> {
  return request<void>(`${CLEANING_API_URL}/${taskId}/delete`, {
    method: "PATCH",
  });
}

export function deleteRoutineCleaningTask(routineId: number): Promise<void> {
  return request<void>(`${CLEANING_ROUTINES_API_URL}/${routineId}`, {
    method: "DELETE",
  });
}

export function getMyCleaningTasks(): Promise<Area[]> {
  return request<Area[]>(`${CLEANING_API_URL}/my`);
}

export function getRoutineCleaningTasks(): Promise<RoutineCleaningTask[]> {
  return request<RoutineCleaningTask[]>(CLEANING_ROUTINES_API_URL);
}

export function claimCleaningTask(taskId: number): Promise<void> {
  return request<void>(`${CLEANING_API_URL}/${taskId}/claim`, {
    method: "PATCH",
  });
}

export function completeCleaningTasks(taskIds: number[]): Promise<void> {
  return request<void>(`${CLEANING_API_URL}/complete`, {
    method: "PATCH",
    body: JSON.stringify({
      taskIds,
    }),
  });
}

export function saveCleanerNote(taskId: number, note: string): Promise<void> {
  return request<void>(`${CLEANING_API_URL}/${taskId}/cleaner-note`, {
    method: "PATCH",
    body: JSON.stringify({
      note,
    }),
  });
}

export function getCleaningInspectionTasks(): Promise<
  CleaningInspectionTask[]
> {
  return request<CleaningInspectionTask[]>(CLEANING_INSPECTION_API_URL);
}

export function approveCleaningTask(taskId: number): Promise<void> {
  return request<void>(`${CLEANING_INSPECTION_API_URL}/${taskId}/approve`, {
    method: "PATCH",
  });
}

export function approveCleaningTasks(taskIds: number[]): Promise<void> {
  return request<void>(`${CLEANING_INSPECTION_API_URL}/approve`, {
    method: "PATCH",
    body: JSON.stringify({
      taskIds,
    }),
  });
}

export function returnCleaningTaskForReclean(
  taskId: number,
  comment: string,
): Promise<void> {
  return request<void>(`${CLEANING_INSPECTION_API_URL}/${taskId}/reclean`, {
    method: "PATCH",
    body: JSON.stringify({
      comment,
    }),
  });
}

export function getCleaningCleaners(): Promise<CleaningCleanerOption[]> {
  return request<CleaningCleanerOption[]>(`${CLEANING_API_BASE_URL}/cleaners`);
}

export function getCleaningLocations(): Promise<CleaningLocationGroup[]> {
  return request<CleaningLocationGroup[]>(`${CLEANING_API_BASE_URL}/locations`);
}

export function getManagerCleaningTasks(
  date: string,
): Promise<ManagerCleaningTask[]> {
  const params = new URLSearchParams({
    date,
  });

  return request<ManagerCleaningTask[]>(
    `${CLEANING_API_URL}?${params.toString()}`,
  );
}

export function generateRoutineCleaningTasks(
  date: string,
): Promise<GenerateRoutineCleaningTasksResult> {
  return request<GenerateRoutineCleaningTasksResult>(
    `${CLEANING_ROUTINES_API_URL}/generate`,
    {
      method: "POST",
      body: JSON.stringify({
        date,
      }),
    },
  );
}
