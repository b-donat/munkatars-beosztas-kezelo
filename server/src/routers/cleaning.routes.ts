import { Router } from "express";

import { prisma } from "../lib/prisma.js";
import { authenticate, requireRoles } from "../middlewares/auth.middleware.js";

import { parseDateOnly } from "../utils/date.utils.js";

class InvalidTaskTransitionError extends Error {
  constructor() {
    super("Invalid cleaning task status transition.");
    this.name = "InvalidTaskTransitionError";
  }
}

interface CleaningLocationNameInput {
  name: string;
  roomNumber: string | null;
}

function formatCleaningLocationName(
  location: CleaningLocationNameInput,
): string {
  return location.roomNumber
    ? `${location.roomNumber} - ${location.name}`
    : location.name;
}

const cleaningRouter = Router();

cleaningRouter.post(
  "/tasks",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (req, res, next) => {
    try {
      const locationId = Number(req.body?.locationId);
      const cleanerId = Number(req.body?.cleanerId);
      const taskDate = parseDateOnly(req.body?.taskDate);

      const title =
        typeof req.body?.title === "string" ? req.body.title.trim() : "";

      const description =
        typeof req.body?.description === "string"
          ? req.body.description.trim()
          : "";

      if (!Number.isInteger(locationId) || locationId < 1) {
        res.status(400).json({
          msg: "Érvénytelen helyszínazonosító.",
        });
        return;
      }

      if (!Number.isInteger(cleanerId) || cleanerId < 1) {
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

      if (!title) {
        res.status(400).json({
          msg: "A feladat megnevezése kötelező.",
        });
        return;
      }

      if (title.length > 100) {
        res.status(400).json({
          msg: "A feladat megnevezése legfeljebb 100 karakter lehet.",
        });
        return;
      }

      if (description.length > 1000) {
        res.status(400).json({
          msg: "A feladat leírása legfeljebb 1000 karakter lehet.",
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

        prisma.user.findFirst({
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
          msg: "Az aktív helyszín nem található.",
        });
        return;
      }

      if (!cleaner) {
        res.status(404).json({
          msg: "Az aktív takarító nem található.",
        });
        return;
      }

      const createdTask = await prisma.cleaningTask.create({
        data: {
          title,
          description: description || null,
          locationId,
          cleanerId,
          taskDate,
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
        id: createdTask.id,
        title: createdTask.title,
        description: createdTask.description,
        taskDate: createdTask.taskDate.toISOString().slice(0, 10),
        status: createdTask.status,
        location: {
          id: createdTask.location.id,
          name: createdTask.location.name,
          roomNumber: createdTask.location.roomNumber,
          area: {
            id: createdTask.location.area.id,
            name: createdTask.location.area.name,
          },
        },
        cleaner: createdTask.cleaner,
      });
    } catch (error) {
      next(error);
    }
  },
);

cleaningRouter.get(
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
          cleanerId,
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
            title: string;
            locationName: string;
            description: string | null;
            taskDate: string;
            status: (typeof tasks)[number]["status"];
            inspectorComment: string | null;
            cleanerComment: string | null;
          }[];
        }
      >();

      for (const task of tasks) {
        const area = task.location.area;

        const item = {
          id: task.id,
          title: task.title,
          locationName: formatCleaningLocationName(task.location),
          description: task.description,
          taskDate: task.taskDate.toISOString().slice(0, 10),
          status: task.status,
          inspectorComment: task.inspectorComment,
          cleanerComment: task.cleanerComment,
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

cleaningRouter.patch(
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

cleaningRouter.patch(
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

cleaningRouter.get(
  "/tasks/inspection",
  authenticate,
  requireRoles("CLEANING_COORDINATOR", "CLEANING_MANAGER"),
  async (_req, res, next) => {
    try {
      const tasks = await prisma.cleaningTask.findMany({
        where: {
          status: "COMPLETED",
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
            cleanedAt: "asc",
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
      res.status(200).json(
        tasks.map((task) => ({
          id: task.id,
          title: task.title,
          locationName: formatCleaningLocationName(task.location),
          description: task.description,
          taskDate: task.taskDate.toISOString().slice(0, 10),
          area: {
            id: task.location.area.id,
            name: task.location.area.name,
          },
          cleaner: task.cleaner,
          cleanedAt: task.cleanedAt?.toISOString() ?? null,
          cleanerComment: task.cleanerComment,
        })),
      );
    } catch (error) {
      next(error);
    }
  },
);

cleaningRouter.patch(
  "/tasks/:taskId/approve",
  authenticate,
  requireRoles("CLEANING_COORDINATOR", "CLEANING_MANAGER"),
  async (req, res, next) => {
    try {
      const inspectorId = req.session.userId;

      if (inspectorId === undefined) {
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
          status: "COMPLETED",
        },
        data: {
          status: "APPROVED",
          inspectorId,
          inspectedAt: new Date(),
          inspectorComment: null,
        },
      });

      if (result.count === 0) {
        res.status(409).json({
          msg: "A feladat nem fogadható el.",
        });
        return;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

cleaningRouter.patch(
  "/tasks/:taskId/reclean",
  authenticate,
  requireRoles("CLEANING_COORDINATOR", "CLEANING_MANAGER"),
  async (req, res, next) => {
    try {
      const inspectorId = req.session.userId;

      if (inspectorId === undefined) {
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

      const inspectorComment =
        typeof req.body?.comment === "string" ? req.body.comment.trim() : "";

      if (!inspectorComment) {
        res.status(400).json({
          msg: "Az újratakarítás indoklása kötelező.",
        });
        return;
      }

      if (inspectorComment.length > 1000) {
        res.status(400).json({
          msg: "Az indoklás legfeljebb 1000 karakter lehet.",
        });
        return;
      }

      const result = await prisma.cleaningTask.updateMany({
        where: {
          id: taskId,
          status: "COMPLETED",
        },
        data: {
          status: "RECLEAN",
          inspectorId,
          inspectedAt: new Date(),
          inspectorComment,
          cleanerComment: null,
        },
      });

      if (result.count === 0) {
        res.status(409).json({
          msg: "A feladat nem küldhető újratakarításra.",
        });
        return;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

export default cleaningRouter;
