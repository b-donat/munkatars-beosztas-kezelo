import { Router } from "express";

import { prisma } from "../lib/prisma.js";
import { authenticate, requireRoles } from "../middlewares/auth.middleware.js";
import { formatCleaningLocationName } from "../utils/cleaning.utils.js";

class InvalidInspectionTransitionError extends Error {
  constructor() {
    super("Invalid inspection transition.");
    this.name = "InvalidInspectionTransitionError";
  }
}

const cleaningInspectionRouter = Router();

cleaningInspectionRouter.get(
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

cleaningInspectionRouter.patch(
  "/tasks/approve",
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
              status: "COMPLETED",
            },
            data: {
              status: "APPROVED",
              inspectorId,
              inspectedAt: new Date(),
              inspectorComment: null,
            },
          });

          if (result.count !== taskIds.length) {
            throw new InvalidInspectionTransitionError();
          }
        });
      } catch (error) {
        if (error instanceof InvalidInspectionTransitionError) {
          res.status(409).json({
            msg: "Egy vagy több feladat már nem fogadható el.",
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

cleaningInspectionRouter.patch(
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

cleaningInspectionRouter.patch(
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

      if (inspectorComment.length > 250) {
        res.status(400).json({
          msg: "Az indoklás legfeljebb 250 karakter lehet.",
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

export default cleaningInspectionRouter;
