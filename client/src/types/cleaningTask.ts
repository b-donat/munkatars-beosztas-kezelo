import type { CleaningTaskStatus } from "./status";

export interface CleaningTask {
  id: number;
  title: string | null;
  locationName: string;
  description: string | null;
  taskDate: string;
  status: CleaningTaskStatus;
  inspectorComment: string | null;
  cleanerComment: string | null;
  isGlobal: boolean;
}
