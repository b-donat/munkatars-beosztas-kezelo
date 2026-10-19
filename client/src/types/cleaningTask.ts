import type { CleaningTaskStatus } from "./status";

export interface CleaningTask {
  id: number;
  name: string;
  status: CleaningTaskStatus;
  inspectorNote?: string;
  cleanerNote?: string;
}
