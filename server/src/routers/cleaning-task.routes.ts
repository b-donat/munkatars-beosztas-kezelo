import { Router } from "express";

import { prisma } from "../lib/prisma.js";
import { authenticate, requireRoles } from "../middlewares/auth.middleware.js";
import { formatCleaningLocationName } from "../utils/cleaning.utils.js";
import { parseDateOnly } from "../utils/date.utils.js";

class InvalidTaskTransitionError extends Error {
  constructor() {
    super("Invalid cleaning task status transition.");
    this.name = "InvalidTaskTransitionError";
  }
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
          locationName: formatCleaningLocationName(task.location),
          area: {
            id: task.location.area.id,
            name: task.location.area.name,
          },
          cleaner: task.cleaner,
        })),
      );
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
