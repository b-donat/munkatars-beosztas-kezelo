import type { ManagerCleaningTask } from "../api/cleaningApi";

export interface ManagerCleaningTaskArea {
  id: number;
  name: string;
  tasks: ManagerCleaningTask[];
}

export function groupManagerCleaningTasksByArea(
  tasks: ManagerCleaningTask[],
): ManagerCleaningTaskArea[] {
  const areaMap = new Map<number, ManagerCleaningTaskArea>();

  for (const task of tasks) {
    if (!task.area) {
      console.error("Manager cleaning task is missing area:", task);
      continue;
    }

    const existingArea = areaMap.get(task.area.id);

    if (existingArea) {
      existingArea.tasks.push(task);
    } else {
      areaMap.set(task.area.id, {
        id: task.area.id,
        name: task.area.name,
        tasks: [task],
      });
    }
  }

  return Array.from(areaMap.values());
}
