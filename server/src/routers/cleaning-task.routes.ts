import { Router } from "express";

import { prisma } from "../lib/prisma.js";
import { authenticate, requireRoles } from "../middlewares/auth.middleware.js";
import { formatCleaningLocationName } from "../utils/cleaning.utils.js";
import { parseDateOnly } from "../utils/date.utils.js";

import { generateRoutineCleaningTasks } from "../services/cleaningRoutine.service.js";

class InvalidTaskTransitionError extends Error {
  constructor() {
    super("Invalid cleaning task status transition.");
    this.name = "InvalidTaskTransitionError";
  }
}

function formatTimeOnly(value: Date | null): string | null {
  if (!value) {
    return null;
  }

  const hours = String(value.getUTCHours()).padStart(2, "0");
  const minutes = String(value.getUTCMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
}

function parseTimeOnly(value: unknown): Date | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    return null;
  }

  return new Date(`1970-01-01T${value}:00.000Z`);
}

const cleaningTaskRouter = Router();

cleaningTaskRouter.get(
  "/tasks",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const taskDate = parseDateOnly(req.query.date);

      if (!taskDate) {
        res.status(400).json({
          msg: "Érvénytelen dátum. Használd az YYYY-MM-DD formátumot.",
        });
        return;
      }

      const tasks = await prisma.cleaningTask.findMany({
        where: {
          taskDate,
          status: {
            not: "DELETED",
          },
        },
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
            },
          },
        },
        orderBy: [
          {
            location: {
              area: {
                name: "asc",
              },
            },
          },
          {
            location: {
              name: "asc",
            },
          },
          {
            title: "asc",
          },
          {
            id: "desc",
          },
        ],
      });

      res.status(200).json(
        tasks.map((task) => ({
          id: task.id,
          title: task.title,
          taskDate: task.taskDate.toISOString().slice(0, 10),
          status: task.status,
          isGlobal: task.cleanerId === null,

          location: {
            id: task.location.id,
            name: task.location.name,
            roomNumber: task.location.roomNumber,
          },

          locationName: formatCleaningLocationName(task.location),

          area: {
            id: task.location.area.id,
            name: task.location.area.name,
          },

          cleaner: task.cleaner,
          inspectorComment: task.inspectorComment,
          cleanerComment: task.cleanerComment,
        })),
      );
    } catch (error) {
      next(error);
    }
  },
);

cleaningTaskRouter.post(
  "/tasks",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const taskDate = parseDateOnly(req.body?.taskDate);
      const locationId = Number(req.body?.locationId);

      const rawCleanerId = req.body?.cleanerId;
      const cleanerId =
        rawCleanerId === null ||
        rawCleanerId === undefined ||
        rawCleanerId === ""
          ? null
          : Number(rawCleanerId);

      const title =
        typeof req.body?.title === "string" ? req.body.title.trim() : "";

      if (!Number.isInteger(locationId) || locationId < 1) {
        res.status(400).json({
          msg: "Válassz érvényes helyiséget.",
        });
        return;
      }

      if (!taskDate) {
        res.status(400).json({
          msg: "Érvénytelen dátum. Használd az YYYY-MM-DD formátumot.",
        });
        return;
      }

      if (
        cleanerId !== null &&
        (!Number.isInteger(cleanerId) || cleanerId < 1)
      ) {
        res.status(400).json({
          msg: "Válassz érvényes takarítót.",
        });
        return;
      }

      if (title.length > 30) {
        res.status(400).json({
          msg: "A rövid részlet legfeljebb 30 karakter lehet.",
        });
        return;
      }

      const [location, cleaner] = await Promise.all([
        prisma.location.findFirst({
          where: {
            id: locationId,
            isActive: true,
            area: {
              isActive: true,
            },
          },
          select: {
            id: true,
          },
        }),

        cleanerId === null
          ? Promise.resolve(null)
          : prisma.user.findFirst({
              where: {
                id: cleanerId,
                role: "CLEANER",
                isActive: true,
              },
              select: {
                id: true,
              },
            }),
      ]);

      if (!location) {
        res.status(404).json({
          msg: "Az aktív helyiség nem található.",
        });
        return;
      }

      if (cleanerId !== null && !cleaner) {
        res.status(404).json({
          msg: "Az aktív takarító nem található.",
        });
        return;
      }

      const task = await prisma.cleaningTask.create({
        data: {
          locationId,
          cleanerId,
          taskDate,
          title: title || null,
          status: "PENDING",
        },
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
            },
          },
        },
      });

      res.status(201).json({
        id: task.id,
        title: task.title,
        taskDate: task.taskDate.toISOString().slice(0, 10),
        status: task.status,
        isGlobal: task.cleanerId === null,

        location: {
          id: task.location.id,
          name: task.location.name,
          roomNumber: task.location.roomNumber,
        },

        locationName: formatCleaningLocationName(task.location),

        area: {
          id: task.location.area.id,
          name: task.location.area.name,
        },

        cleaner: task.cleaner,
        inspectorComment: task.inspectorComment,
        cleanerComment: task.cleanerComment,
      });
    } catch (error) {
      next(error);
    }
  },
);

cleaningTaskRouter.get(
  "/routines",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (_req, res, next) => {
    try {
      const routines = await prisma.routineCleaningTask.findMany({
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
            },
          },
        },
        orderBy: [
          {
            location: {
              area: {
                name: "asc",
              },
            },
          },
          {
            location: {
              name: "asc",
            },
          },
          {
            cleaningTime: "asc",
          },
        ],
      });

      res.status(200).json(
        routines.map((routine) => ({
          id: routine.id,
          title: routine.title,
          routineType: routine.routineType,
          cleaningTime: formatTimeOnly(routine.cleaningTime),
          weekdays: routine.weekdays,
          isActive: routine.isActive,

          location: {
            id: routine.location.id,
            name: routine.location.name,
            roomNumber: routine.location.roomNumber,
            area: {
              id: routine.location.area.id,
              name: routine.location.area.name,
            },
          },

          cleaner: routine.cleaner,
        })),
      );
    } catch (error) {
      next(error);
    }
  },
);

cleaningTaskRouter.post(
  "/routines",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const locationId = Number(req.body?.locationId);

      const rawCleanerId = req.body?.cleanerId;
      const cleanerId =
        rawCleanerId === null ||
        rawCleanerId === undefined ||
        rawCleanerId === ""
          ? null
          : Number(rawCleanerId);

      const title =
        typeof req.body?.title === "string" ? req.body.title.trim() : "";

      const routineType = req.body?.routineType;

      const rawCleaningTime = req.body?.cleaningTime;
      const cleaningTime = parseTimeOnly(rawCleaningTime);

      const rawWeekdays: unknown[] = Array.isArray(req.body?.weekdays)
        ? req.body.weekdays
        : [];

      const weekdays = Array.from(
        new Set(rawWeekdays.map((value) => Number(value))),
      ).sort((first, second) => first - second);

      if (!Number.isInteger(locationId) || locationId < 1) {
        res.status(400).json({
          msg: "Válassz érvényes helyiséget.",
        });
        return;
      }

      if (
        cleanerId !== null &&
        (!Number.isInteger(cleanerId) || cleanerId < 1)
      ) {
        res.status(400).json({
          msg: "Válassz érvényes takarítót.",
        });
        return;
      }

      if (title.length > 30) {
        res.status(400).json({
          msg: "A rövid részlet legfeljebb 30 karakter lehet.",
        });
        return;
      }

      if (routineType !== "DAILY" && routineType !== "WEEKLY") {
        res.status(400).json({
          msg: "Érvénytelen gyakoriság.",
        });
        return;
      }

      if (
        rawCleaningTime !== null &&
        rawCleaningTime !== undefined &&
        rawCleaningTime !== "" &&
        !cleaningTime
      ) {
        res.status(400).json({
          msg: "Az időpont formátuma HH:mm legyen.",
        });
        return;
      }

      if (
        weekdays.some(
          (weekday) => !Number.isInteger(weekday) || weekday < 1 || weekday > 7,
        )
      ) {
        res.status(400).json({
          msg: "Érvénytelen hétköznap.",
        });
        return;
      }

      if (routineType === "WEEKLY" && weekdays.length === 0) {
        res.status(400).json({
          msg: "Heti rutinhoz legalább egy napot válassz.",
        });
        return;
      }

      const [location, cleaner] = await Promise.all([
        prisma.location.findFirst({
          where: {
            id: locationId,
            isActive: true,
            area: {
              isActive: true,
            },
          },
          select: {
            id: true,
          },
        }),

        cleanerId === null
          ? Promise.resolve(null)
          : prisma.user.findFirst({
              where: {
                id: cleanerId,
                role: "CLEANER",
                isActive: true,
              },
              select: {
                id: true,
              },
            }),
      ]);

      if (!location) {
        res.status(404).json({
          msg: "Az aktív helyiség nem található.",
        });
        return;
      }

      if (cleanerId !== null && !cleaner) {
        res.status(404).json({
          msg: "Az aktív takarító nem található.",
        });
        return;
      }

      const routine = await prisma.routineCleaningTask.create({
        data: {
          locationId,
          cleanerId,
          title: title || null,
          routineType,
          cleaningTime,
          weekdays: routineType === "WEEKLY" ? weekdays : [],
        },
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
            },
          },
        },
      });

      res.status(201).json({
        id: routine.id,
        title: routine.title,
        routineType: routine.routineType,
        cleaningTime: formatTimeOnly(routine.cleaningTime),
        weekdays: routine.weekdays,
        isActive: routine.isActive,

        location: {
          id: routine.location.id,
          name: routine.location.name,
          roomNumber: routine.location.roomNumber,
          area: {
            id: routine.location.area.id,
            name: routine.location.area.name,
          },
        },

        cleaner: routine.cleaner,
      });
    } catch (error) {
      next(error);
    }
  },
);

cleaningTaskRouter.post(
  "/routines/generate",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const taskDate = parseDateOnly(req.body?.date);

      if (!taskDate) {
        res.status(400).json({
          msg: "Érvénytelen dátum. Használd az YYYY-MM-DD formátumot.",
        });
        return;
      }
      const createdCount = await generateRoutineCleaningTasks(taskDate);

      res.status(200).json({
        createdCount,
      });
    } catch (error) {
      next(error);
    }
  },
);

cleaningTaskRouter.patch(
  "/routines/:routineId",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const routineId = Number(req.params.routineId);
      const locationId = Number(req.body?.locationId);

      const rawCleanerId = req.body?.cleanerId;
      const cleanerId =
        rawCleanerId === null ||
        rawCleanerId === undefined ||
        rawCleanerId === ""
          ? null
          : Number(rawCleanerId);

      const title =
        typeof req.body?.title === "string" ? req.body.title.trim() : "";

      const routineType = req.body?.routineType;
      const rawCleaningTime = req.body?.cleaningTime;
      const cleaningTime = parseTimeOnly(rawCleaningTime);
      const isActive = req.body?.isActive;

      const rawWeekdays: unknown[] = Array.isArray(req.body?.weekdays)
        ? req.body.weekdays
        : [];

      const weekdays = Array.from(
        new Set(rawWeekdays.map((value) => Number(value))),
      ).sort((first, second) => first - second);

      if (!Number.isInteger(routineId) || routineId < 1) {
        res.status(400).json({
          msg: "Érvénytelen rutinazonosító.",
        });
        return;
      }

      if (!Number.isInteger(locationId) || locationId < 1) {
        res.status(400).json({
          msg: "Válassz érvényes helyiséget.",
        });
        return;
      }

      if (
        cleanerId !== null &&
        (!Number.isInteger(cleanerId) || cleanerId < 1)
      ) {
        res.status(400).json({
          msg: "Válassz érvényes takarítót.",
        });
        return;
      }

      if (title.length > 30) {
        res.status(400).json({
          msg: "A rövid részlet legfeljebb 30 karakter lehet.",
        });
        return;
      }

      if (routineType !== "DAILY" && routineType !== "WEEKLY") {
        res.status(400).json({
          msg: "Érvénytelen gyakoriság.",
        });
        return;
      }

      if (typeof isActive !== "boolean") {
        res.status(400).json({
          msg: "Érvénytelen aktív állapot.",
        });
        return;
      }

      if (
        rawCleaningTime !== null &&
        rawCleaningTime !== undefined &&
        rawCleaningTime !== "" &&
        !cleaningTime
      ) {
        res.status(400).json({
          msg: "Az időpont formátuma HH:mm legyen.",
        });
        return;
      }

      if (
        weekdays.some(
          (weekday) => !Number.isInteger(weekday) || weekday < 1 || weekday > 7,
        )
      ) {
        res.status(400).json({
          msg: "Érvénytelen hétköznap.",
        });
        return;
      }

      if (routineType === "WEEKLY" && weekdays.length === 0) {
        res.status(400).json({
          msg: "Heti rutinhoz legalább egy napot válassz.",
        });
        return;
      }

      const [routineExists, location, cleaner] = await Promise.all([
        prisma.routineCleaningTask.findUnique({
          where: {
            id: routineId,
          },
          select: {
            id: true,
          },
        }),

        prisma.location.findFirst({
          where: {
            id: locationId,
            isActive: true,
            area: {
              isActive: true,
            },
          },
          select: {
            id: true,
          },
        }),

        cleanerId === null
          ? Promise.resolve(null)
          : prisma.user.findFirst({
              where: {
                id: cleanerId,
                role: "CLEANER",
                isActive: true,
              },
              select: {
                id: true,
              },
            }),
      ]);

      if (!routineExists) {
        res.status(404).json({
          msg: "A rutin nem található.",
        });
        return;
      }

      if (!location) {
        res.status(404).json({
          msg: "Az aktív helyiség nem található.",
        });
        return;
      }

      if (cleanerId !== null && !cleaner) {
        res.status(404).json({
          msg: "Az aktív takarító nem található.",
        });
        return;
      }

      const routine = await prisma.routineCleaningTask.update({
        where: {
          id: routineId,
        },
        data: {
          locationId,
          cleanerId,
          title: title || null,
          routineType,
          cleaningTime,
          weekdays: routineType === "WEEKLY" ? weekdays : [],
          isActive,
        },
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
            },
          },
        },
      });

      res.status(200).json({
        id: routine.id,
        title: routine.title,
        routineType: routine.routineType,
        cleaningTime: formatTimeOnly(routine.cleaningTime),
        weekdays: routine.weekdays,
        isActive: routine.isActive,

        location: {
          id: routine.location.id,
          name: routine.location.name,
          roomNumber: routine.location.roomNumber,
          area: {
            id: routine.location.area.id,
            name: routine.location.area.name,
          },
        },

        cleaner: routine.cleaner,
      });
    } catch (error) {
      next(error);
    }
  },
);

cleaningTaskRouter.delete(
  "/routines/:routineId",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const routineId = Number(req.params.routineId);

      if (!Number.isInteger(routineId) || routineId < 1) {
        res.status(400).json({
          msg: "Érvénytelen rutinazonosító.",
        });
        return;
      }

      const result = await prisma.routineCleaningTask.deleteMany({
        where: {
          id: routineId,
        },
      });

      if (result.count === 0) {
        res.status(404).json({
          msg: "A rutin nem található.",
        });
        return;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

cleaningTaskRouter.get(
  "/tasks/my",
  authenticate,
  requireRoles("CLEANER"),
  async (req, res, next) => {
    try {
      const cleanerId = req.session.userId;

      if (cleanerId === undefined) {
        res.status(401).json({
          msg: "Nincs bejelentkezett felhasználó.",
        });
        return;
      }

      const tasks = await prisma.cleaningTask.findMany({
        where: {
          status: {
            not: "DELETED",
          },

          OR: [
            {
              cleanerId,
            },
            {
              cleanerId: null,
              status: "PENDING",
            },
          ],
        },

        include: {
          location: {
            include: {
              area: true,
            },
          },
        },
        orderBy: [
          {
            taskDate: "asc",
          },
          {
            location: {
              area: {
                name: "asc",
              },
            },
          },
          {
            location: {
              name: "asc",
            },
          },
        ],
      });

      const areaMap = new Map<
        number,
        {
          id: number;
          name: string;
          tasks: {
            id: number;
            title: string | null;
            locationName: string;
            taskDate: string;
            status: (typeof tasks)[number]["status"];
            inspectorComment: string | null;
            cleanerComment: string | null;
            isGlobal: boolean;
          }[];
        }
      >();

      for (const task of tasks) {
        const area = task.location.area;

        const item = {
          id: task.id,
          title: task.title,
          locationName: formatCleaningLocationName(task.location),
          taskDate: task.taskDate.toISOString().slice(0, 10),
          status: task.status,
          inspectorComment: task.inspectorComment,
          cleanerComment: task.cleanerComment,
          isGlobal: task.cleanerId === null,
        };

        const existingArea = areaMap.get(area.id);

        if (existingArea) {
          existingArea.tasks.push(item);
        } else {
          areaMap.set(area.id, {
            id: area.id,
            name: area.name,
            tasks: [item],
          });
        }
      }

      res.status(200).json(Array.from(areaMap.values()));
    } catch (error) {
      next(error);
    }
  },
);

cleaningTaskRouter.patch(
  "/tasks/complete",
  authenticate,
  requireRoles("CLEANER"),
  async (req, res, next) => {
    try {
      const cleanerId = req.session.userId;

      if (cleanerId === undefined) {
        res.status(401).json({
          msg: "Nincs bejelentkezett felhasználó.",
        });
        return;
      }

      if (!Array.isArray(req.body?.taskIds)) {
        res.status(400).json({
          msg: "A feladatazonosítók megadása kötelező.",
        });
        return;
      }

      const rawTaskIds: unknown[] = req.body.taskIds;

      const taskIds = Array.from(
        new Set(rawTaskIds.map((value) => Number(value))),
      );

      if (
        taskIds.length === 0 ||
        taskIds.some((taskId) => !Number.isInteger(taskId) || taskId < 1)
      ) {
        res.status(400).json({
          msg: "Érvénytelen feladatazonosító.",
        });
        return;
      }

      try {
        await prisma.$transaction(async (tx) => {
          const result = await tx.cleaningTask.updateMany({
            where: {
              id: {
                in: taskIds,
              },
              cleanerId,
              status: {
                in: ["PENDING", "RECLEAN"],
              },
            },
            data: {
              status: "COMPLETED",
              cleanedAt: new Date(),
            },
          });

          if (result.count !== taskIds.length) {
            throw new InvalidTaskTransitionError();
          }
        });
      } catch (error) {
        if (error instanceof InvalidTaskTransitionError) {
          res.status(409).json({
            msg: "Egy vagy több feladat nem küldhető ellenőrzésre.",
          });
          return;
        }

        throw error;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

cleaningTaskRouter.patch(
  "/tasks/:taskId/delete",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const taskId = Number(req.params.taskId);

      if (!Number.isInteger(taskId) || taskId < 1) {
        res.status(400).json({
          msg: "Érvénytelen feladatazonosító.",
        });
        return;
      }

      const result = await prisma.cleaningTask.updateMany({
        where: {
          id: taskId,
          status: {
            not: "DELETED",
          },
        },
        data: {
          status: "DELETED",
        },
      });

      if (result.count === 0) {
        res.status(404).json({
          msg: "A feladat nem található vagy már törölték.",
        });
        return;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

cleaningTaskRouter.patch(
  "/tasks/:taskId",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const taskId = Number(req.params.taskId);
      const locationId = Number(req.body?.locationId);
      const taskDate = parseDateOnly(req.body?.taskDate);

      const rawCleanerId = req.body?.cleanerId;

      const cleanerId =
        rawCleanerId === null ||
        rawCleanerId === undefined ||
        rawCleanerId === ""
          ? null
          : Number(rawCleanerId);

      const title =
        typeof req.body?.title === "string" ? req.body.title.trim() : "";

      const requestedStatus =
        typeof req.body?.status === "string" ? req.body.status : null;

      const statusChangeReason =
        typeof req.body?.statusChangeReason === "string"
          ? req.body.statusChangeReason.trim()
          : "";

      if (!Number.isInteger(taskId) || taskId < 1) {
        res.status(400).json({
          msg: "Érvénytelen feladatazonosító.",
        });
        return;
      }

      if (!Number.isInteger(locationId) || locationId < 1) {
        res.status(400).json({
          msg: "Érvénytelen helyszínazonosító.",
        });
        return;
      }

      if (
        cleanerId !== null &&
        (!Number.isInteger(cleanerId) || cleanerId < 1)
      ) {
        res.status(400).json({
          msg: "Érvénytelen takarítóazonosító.",
        });
        return;
      }

      if (!taskDate) {
        res.status(400).json({
          msg: "Érvénytelen feladatdátum. Használd az YYYY-MM-DD formátumot.",
        });
        return;
      }

      if (title.length > 30) {
        res.status(400).json({
          msg: "A rövid részlet legfeljebb 30 karakter lehet.",
        });
        return;
      }

      const existingTask = await prisma.cleaningTask.findFirst({
        where: {
          id: taskId,
          status: {
            not: "DELETED",
          },
        },
        select: {
          id: true,
          status: true,
        },
      });

      if (!existingTask) {
        res.status(404).json({
          msg: "A takarítási feladat nem található vagy törölték.",
        });
        return;
      }

      if (
        requestedStatus !== "PENDING" &&
        requestedStatus !== "RECLEAN" &&
        requestedStatus !== "COMPLETED" &&
        requestedStatus !== "APPROVED"
      ) {
        res.status(400).json({
          msg: "Érvénytelen feladatállapot.",
        });
        return;
      }

      const statusChanged = requestedStatus !== existingTask.status;

      if (
        statusChanged &&
        requestedStatus !== "PENDING" &&
        requestedStatus !== "RECLEAN"
      ) {
        res.status(400).json({
          msg: "Csak takarítandó vagy újratakarítandó állapot állítható be.",
        });
        return;
      }

      if (statusChanged && !statusChangeReason) {
        res.status(400).json({
          msg: "Az állapot módosításának indoklása kötelező.",
        });
        return;
      }

      if (statusChangeReason.length > 250) {
        res.status(400).json({
          msg: "A módosítás indoka legfeljebb 250 karakter lehet.",
        });
        return;
      }

      if (requestedStatus === "RECLEAN" && cleanerId === null) {
        res.status(400).json({
          msg: "Az újratakarítandó feladathoz takarítót kell rendelni.",
        });
        return;
      }

      const locationPromise = prisma.location.findFirst({
        where: {
          id: locationId,
          isActive: true,
          area: {
            isActive: true,
          },
        },
        select: {
          id: true,
        },
      });

      const cleanerPromise =
        cleanerId === null
          ? Promise.resolve(null)
          : prisma.user.findFirst({
              where: {
                id: cleanerId,
                role: "CLEANER",
                isActive: true,
              },
              select: {
                id: true,
              },
            });

      const [location, cleaner] = await Promise.all([
        locationPromise,
        cleanerPromise,
      ]);

      if (!location) {
        res.status(404).json({
          msg: "Az aktív helyszín nem található.",
        });
        return;
      }

      if (cleanerId !== null && !cleaner) {
        res.status(404).json({
          msg: "Az aktív takarító nem található.",
        });
        return;
      }

      const updateResult = await prisma.cleaningTask.updateMany({
        where: {
          id: taskId,
          status: existingTask.status,
        },
        data: {
          title: title || null,
          taskDate,
          locationId,
          cleanerId,
          status: requestedStatus,

          ...(statusChanged && {
            cleanedAt: null,
            inspectedAt: null,
            inspectorId: null,
          }),
        },
      });

      if (updateResult.count === 0) {
        res.status(409).json({
          msg: "A feladat időközben megváltozott, ezért nem módosítható.",
        });
        return;
      }

      const updatedTask = await prisma.cleaningTask.findFirst({
        where: {
          id: taskId,
          status: {
            not: "DELETED",
          },
        },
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
            },
          },
        },
      });

      if (!updatedTask) {
        res.status(404).json({
          msg: "A takarítási feladat nem található.",
        });
        return;
      }

      res.status(200).json({
        id: updatedTask.id,
        title: updatedTask.title,
        taskDate: updatedTask.taskDate.toISOString().slice(0, 10),
        status: updatedTask.status,
        isGlobal: updatedTask.cleanerId === null,

        location: {
          id: updatedTask.location.id,
          name: updatedTask.location.name,
          roomNumber: updatedTask.location.roomNumber,
        },

        locationName: formatCleaningLocationName(updatedTask.location),

        area: {
          id: updatedTask.location.area.id,
          name: updatedTask.location.area.name,
        },

        cleaner: updatedTask.cleaner,
        inspectorComment: updatedTask.inspectorComment,
        cleanerComment: updatedTask.cleanerComment,
      });
    } catch (error) {
      next(error);
    }
  },
);

cleaningTaskRouter.patch(
  "/tasks/:taskId/claim",
  authenticate,
  requireRoles("CLEANER"),
  async (req, res, next) => {
    try {
      const cleanerId = req.session.userId;

      if (cleanerId === undefined) {
        res.status(401).json({
          msg: "Nincs bejelentkezett felhasználó.",
        });
        return;
      }

      const taskId = Number(req.params.taskId);

      if (!Number.isInteger(taskId) || taskId < 1) {
        res.status(400).json({
          msg: "Érvénytelen feladatazonosító.",
        });
        return;
      }

      const result = await prisma.cleaningTask.updateMany({
        where: {
          id: taskId,
          cleanerId: null,
          status: "PENDING",
        },
        data: {
          cleanerId,
        },
      });

      if (result.count === 0) {
        res.status(409).json({
          msg: "A feladat már nem vállalható el.",
        });
        return;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

cleaningTaskRouter.patch(
  "/tasks/:taskId/cleaner-note",
  authenticate,
  requireRoles("CLEANER"),
  async (req, res, next) => {
    try {
      const cleanerId = req.session.userId;

      if (cleanerId === undefined) {
        res.status(401).json({
          msg: "Nincs bejelentkezett felhasználó.",
        });
        return;
      }

      const taskId = Number(req.params.taskId);

      if (!Number.isInteger(taskId) || taskId < 1) {
        res.status(400).json({
          msg: "Érvénytelen feladatazonosító.",
        });
        return;
      }

      const cleanerComment =
        typeof req.body?.note === "string" ? req.body.note.trim() : "";

      if (!cleanerComment) {
        res.status(400).json({
          msg: "A megjegyzés megadása kötelező.",
        });
        return;
      }

      if (cleanerComment.length > 1000) {
        res.status(400).json({
          msg: "A megjegyzés legfeljebb 1000 karakter lehet.",
        });
        return;
      }

      const task = await prisma.cleaningTask.findFirst({
        where: {
          id: taskId,
          cleanerId,
        },
        select: {
          id: true,
          status: true,
        },
      });

      if (!task) {
        res.status(404).json({
          msg: "A takarítási feladat nem található.",
        });
        return;
      }

      if (task.status !== "RECLEAN") {
        res.status(409).json({
          msg: "Megjegyzés csak újratakarítandó feladathoz adható.",
        });
        return;
      }

      await prisma.cleaningTask.update({
        where: {
          id: taskId,
        },
        data: {
          cleanerComment,
        },
      });

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

export default cleaningTaskRouter;
