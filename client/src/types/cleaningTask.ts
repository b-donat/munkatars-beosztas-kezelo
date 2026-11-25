import type { CleaningTaskStatus } from "./status";

export interface CleaningTask {
  id: number;
  title: string | null;
  taskDate: string;
  status: CleaningTaskStatus;
  locationName: string;
  inspectorComment: string | null;
  cleanerComment: string | null;
  isGlobal: boolean;

  location: {
    id: number;
    name: string;
    roomNumber: string | null;
  };

  area: {
    id: number;
    name: string;
  };

  cleaner: {
    id: number;
    firstName: string;
    lastName: string;
  } | null;
}

export interface CleaningTaskFormValues {
  taskDate: string;
  areaId: number | null;
  locationId: number | null;
  cleanerId: number | null;
  title: string;
  status: CleaningTaskStatus;
  statusChangeReason: string;
}

export interface CreateCleaningTaskInput {
  taskDate: string;
  locationId: number;
  cleanerId: number | null;
  title: string;
}

export interface UpdateCleaningTaskInput extends CreateCleaningTaskInput {
  status: CleaningTaskStatus;
  statusChangeReason: string;
}
