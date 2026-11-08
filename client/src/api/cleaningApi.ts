import { request } from "./apiClient";

import type { Area } from "../types/area";
import type { CleaningTaskStatus } from "../types/status";

const CLEANING_API_BASE_URL = "/api/cleaning";
const CLEANING_API_URL = `${CLEANING_API_BASE_URL}/tasks`;

export interface CreateCleaningTaskRequest {
  title?: string;
  description?: string;
  locationId: number;
  cleanerId: number | null;
  taskDate: string;
}

export interface CreatedCleaningTask {
  id: number;
  title: string | null;
  description: string | null;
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
  description: string | null;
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

export function createCleaningTask(
  values: CreateCleaningTaskRequest,
): Promise<CreatedCleaningTask> {
  return request<CreatedCleaningTask>(CLEANING_API_URL, {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export function getMyCleaningTasks(): Promise<Area[]> {
  return request<Area[]>(`${CLEANING_API_URL}/my`);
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
  return request<CleaningInspectionTask[]>(`${CLEANING_API_URL}/inspection`);
}

export function approveCleaningTask(taskId: number): Promise<void> {
  return request<void>(`${CLEANING_API_URL}/${taskId}/approve`, {
    method: "PATCH",
  });
}

export function returnCleaningTaskForReclean(
  taskId: number,
  comment: string,
): Promise<void> {
  return request<void>(`${CLEANING_API_URL}/${taskId}/reclean`, {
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
