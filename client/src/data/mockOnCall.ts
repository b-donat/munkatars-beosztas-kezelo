import type { DriverOnCallDay } from "../types/transport";

function getMondayOfWeek(): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);

  const d = date.getDay();

  const daysSinceMonday = d === 0 ? 6 : d - 1;

  date.setDate(date.getDate() - daysSinceMonday);

  return date;
}

function createWeekDay(weekOffset: number, dayOffset: number): string {
  const date = getMondayOfWeek();

  date.setDate(date.getDate() + weekOffset * 7 + dayOffset);

  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");

  return `${y}-${m}-${d}`;
}

export const initialOnCallDays: DriverOnCallDay[] = [
  {
    id: 1,
    driverId: 12,
    date: createWeekDay(0, 2),
    note: "Egész napos ügyelet",
  },
  {
    id: 2,
    driverId: 12,
    date: createWeekDay(1, 4),
    startTime: "18:00",
    endTime: "06:00",
    note: "Éjszakai ügyelet",
  },
];
