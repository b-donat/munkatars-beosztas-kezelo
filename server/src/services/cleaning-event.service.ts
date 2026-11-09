import { prisma } from "../lib/prisma.js";

import {
  calculateScheduledAt,
  getCleaningDateOnly,
} from "../utils/cleaning-event.utils.js";

export const eventTemplateInclude = {
  taskTemplates: {
    include: {
      location: {
        include: {
          area: true,
        },
      },
      cleaner: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          role: true,
          isActive: true,
        },
      },
    },
    orderBy: [
      {
        offsetMinutes: "asc" as const,
      },
      {
        id: "asc" as const,
      },
    ],
  },
};

export async function getActiveEventTemplate(eventTemplateId: number) {
  return prisma.cleaningEventTemplate.findFirst({
    where: {
      id: eventTemplateId,
      isActive: true,
    },
    include: eventTemplateInclude,
  });
}

type ActiveEventTemplate = NonNullable<
  Awaited<ReturnType<typeof getActiveEventTemplate>>
>;

export function getEventTemplateProblem(
  template: Awaited<ReturnType<typeof getActiveEventTemplate>>,
): string | null {
  if (!template) {
    return "Az aktív eseménysablon nem található.";
  }

  if (template.taskTemplates.length === 0) {
    return "Az eseménysablon nem tartalmaz feladatokat.";
  }

  const containsInvalidLocation = template.taskTemplates.some(
    (task) => !task.location.isActive || !task.location.area.isActive,
  );

  if (containsInvalidLocation) {
    return "Az eseménysablon inaktív helyiséget tartalmaz.";
  }

  const containsInvalidCleaner = template.taskTemplates.some(
    (task) =>
      task.cleaner !== null &&
      (!task.cleaner.isActive || task.cleaner.role !== "CLEANER"),
  );

  if (containsInvalidCleaner) {
    return "Az eseménysablon inaktív vagy érvénytelen takarítót tartalmaz.";
  }

  return null;
}

export function buildEventTaskPreview(
  template: ActiveEventTemplate,
  startsAt: Date,
) {
  return template.taskTemplates.map((taskTemplate) => {
    const scheduledAt = calculateScheduledAt(
      startsAt,
      taskTemplate.offsetMinutes,
    );

    return {
      eventTaskTemplateId: taskTemplate.id,
      title: taskTemplate.title,
      offsetMinutes: taskTemplate.offsetMinutes,
      taskDate: getCleaningDateOnly(scheduledAt),
      scheduledAt,
      cleanerId: taskTemplate.cleanerId,

      location: {
        id: taskTemplate.location.id,
        name: taskTemplate.location.name,
        roomNumber: taskTemplate.location.roomNumber,
        area: {
          id: taskTemplate.location.area.id,
          name: taskTemplate.location.area.name,
        },
      },

      cleaner: taskTemplate.cleaner
        ? {
            id: taskTemplate.cleaner.id,
            firstName: taskTemplate.cleaner.firstName,
            lastName: taskTemplate.cleaner.lastName,
          }
        : null,
    };
  });
}

export async function createEventWithTasks(
  template: ActiveEventTemplate,
  name: string,
  startsAt: Date,
) {
  const previewTasks = buildEventTaskPreview(template, startsAt);

  return prisma.$transaction(async (tx) => {
    const event = await tx.cleaningEvent.create({
      data: {
        eventTemplateId: template.id,
        name,
        startsAt,
      },
    });

    await tx.cleaningTask.createMany({
      data: previewTasks.map((task) => ({
        title: task.title,
        taskDate: task.taskDate,
        scheduledAt: task.scheduledAt,
        locationId: task.location.id,
        cleanerId: task.cleanerId,
        cleaningEventId: event.id,
        eventTaskTemplateId: task.eventTaskTemplateId,
        status: "PENDING",
      })),
    });

    return {
      event,
      createdCount: previewTasks.length,
    };
  });
}
