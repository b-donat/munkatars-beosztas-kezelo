import type { CleaningTaskStatus } from "./status";

export interface CleaningTask {
  id: number;
  title: string | null;
  locationName: string;
  taskDate: string;
  status: CleaningTaskStatus;
  inspectorComment: string | null;
  cleanerComment: string | null;
  isGlobal: boolean;
}
