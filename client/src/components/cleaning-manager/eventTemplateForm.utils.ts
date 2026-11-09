import type { CreateEventTemplateTaskRequest } from "../../api/cleaningEventApi";

export type OffsetUnit = "MINUTES" | "HOURS";

export type OffsetDirection = "BEFORE" | "AT" | "AFTER";

export interface EventTemplateLocationOption {
  id: number;
  name: string;
  areaName: string;
}

export interface EditableTemplateTask {
  localId: string;
  title: string;
  locationId: number;
  cleanerId: number | null;
  offsetAmount: string;
  offsetUnit: OffsetUnit;
  offsetDirection: OffsetDirection;
}

export function createEmptyTemplateTask(
  defaultLocationId = 0,
): EditableTemplateTask {
  return {
    localId: crypto.randomUUID(),
    title: "",
    locationId: defaultLocationId,
    cleanerId: null,
    offsetAmount: "1",
    offsetUnit: "HOURS",
    offsetDirection: "BEFORE",
  };
}

export function calculateOffsetMinutes(
  task: EditableTemplateTask,
): number | null {
  if (task.offsetDirection === "AT") {
    return 0;
  }

  if (task.offsetAmount.trim() === "") {
    return null;
  }

  const amount = Number(task.offsetAmount);

  if (!Number.isFinite(amount) || amount < 0) {
    return null;
  }

  const minutes =
    task.offsetUnit === "HOURS" ? Math.round(amount * 60) : Math.round(amount);

  return task.offsetDirection === "BEFORE" ? -minutes : minutes;
}

export function normalizeTemplateTasks(
  tasks: EditableTemplateTask[],
): CreateEventTemplateTaskRequest[] | null {
  const result: CreateEventTemplateTaskRequest[] = [];

  for (const task of tasks) {
    const title = task.title.trim();
    const offsetMinutes = calculateOffsetMinutes(task);

    if (
      title.length === 0 ||
      title.length > 100 ||
      task.locationId < 1 ||
      offsetMinutes === null ||
      offsetMinutes < -1440 ||
      offsetMinutes > 2880
    ) {
      return null;
    }

    result.push({
      title,
      locationId: task.locationId,
      cleanerId: task.cleanerId,
      offsetMinutes,
    });
  }

  return result;
}

export function getMaximumOffset(
  unit: OffsetUnit,
  direction: OffsetDirection,
): number {
  if (unit === "HOURS") {
    return direction === "BEFORE" ? 24 : 48;
  }

  return direction === "BEFORE" ? 1440 : 2880;
}
