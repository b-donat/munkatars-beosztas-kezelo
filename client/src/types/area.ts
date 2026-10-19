import type { CleaningTask } from "../types/cleaningTask";

export interface Area {
  id: number;
  name: string;
  tasks: CleaningTask[];
}
