import { prisma } from "../lib/prisma.js";

function getIsoWeekday(date: Date): number {
  const weekday = date.getUTCDay();

  return weekday === 0 ? 7 : weekday;
}

export async function generateRoutineCleaningTasks(
  taskDate: Date,
): Promise<number> {
  const isoWeekday = getIsoWeekday(taskDate);

  const routines = await prisma.routineCleaningTask.findMany({
    where: {
      isActive: true,

      location: {
        isActive: true,
        area: {
          isActive: true,
        },
      },

      AND: [
        {
          OR: [
            {
              routineType: "DAILY",
            },
            {
              routineType: "WEEKLY",
              weekdays: {
                has: isoWeekday,
              },
            },
          ],
        },
        {
          OR: [
            {
              cleanerId: null,
            },
            {
              cleaner: {
                isActive: true,
                role: "CLEANER",
              },
            },
          ],
        },
      ],
    },

    select: {
      id: true,
      title: true,
      locationId: true,
      cleanerId: true,
    },
  });

  if (routines.length === 0) {
    return 0;
  }

  const result = await prisma.cleaningTask.createMany({
    data: routines.map((routine) => ({
      title: routine.title,
      taskDate,
      locationId: routine.locationId,
      cleanerId: routine.cleanerId,
      routineCleaningTaskId: routine.id,
      status: "PENDING" as const,
    })),
    skipDuplicates: true,
  });

  return result.count;
}
