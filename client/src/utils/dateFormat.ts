const huLocale = "hu-HU";

function toDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

export function formatDateTime(value: string | Date): string {
  return toDate(value).toLocaleString(huLocale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(value: string | Date): string {
  return toDate(value).toLocaleString(huLocale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatTime(value: string | Date): string {
  return toDate(value).toLocaleString(huLocale, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatWeekdayDate(value: string | Date): string {
  return toDate(value).toLocaleString(huLocale, {
    month: "long",
    day: "numeric",
    weekday: "long",
  });
}

export function formatDateWeekday(value: string | Date): string {
  return toDate(value).toLocaleString(huLocale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
}
