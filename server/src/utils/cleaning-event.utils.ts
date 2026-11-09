export interface ParsedEventTemplateTaskInput {
  locationId: number;
  cleanerId: number | null;
  title: string;
  offsetMinutes: number;
}

const CLEANING_TIME_ZONE = "Europe/Budapest";

const ISO_DATE_TIME_WITH_OFFSET =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

export function parseEventDate(value: unknown): Date | null {
  if (typeof value !== "string" || !ISO_DATE_TIME_WITH_OFFSET.test(value)) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function parseEventTemplateTasks(
  value: unknown,
): ParsedEventTemplateTaskInput[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  return value.map((rawValue) => {
    const task =
      typeof rawValue === "object" && rawValue !== null
        ? (rawValue as Record<string, unknown>)
        : {};

    const rawCleanerId = task.cleanerId;

    return {
      locationId: Number(task.locationId),

      cleanerId:
        rawCleanerId === null ||
        rawCleanerId === undefined ||
        rawCleanerId === ""
          ? null
          : Number(rawCleanerId),

      title: typeof task.title === "string" ? task.title.trim() : "",

      offsetMinutes: Number(task.offsetMinutes),
    };
  });
}

export function calculateScheduledAt(
  startsAt: Date,
  offsetMinutes: number,
): Date {
  return new Date(startsAt.getTime() + offsetMinutes * 60_000);
}

export function getCleaningDateOnly(date: Date): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CLEANING_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value;

  const month = parts.find((part) => part.type === "month")?.value;

  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("A feladat dátumának meghatározása sikertelen.");
  }

  return new Date(`${year}-${month}-${day}T00:00:00.000Z`);
}
