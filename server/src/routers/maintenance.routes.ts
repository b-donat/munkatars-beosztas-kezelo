import { Router } from "express";
import { prisma } from "../lib/prisma.js";

import {
  normalizeIntegerArray,
  normalizeNullableInteger,
  normalizeRequiredString,
  normalizePriority,
  normalizeOptionalString,
  normalizeOptionalDate,
} from "../utils/maintenance.validation.js";

import { authenticate, requireRoles } from "../middlewares/auth.middleware.js";

const maintenanceRouter = Router();

maintenanceRouter.get(
  "/tasks",
  authenticate,
  requireRoles("MAINTENANCE_MANAGER"),
  async (_req, res, next) => {
    try {
      const tasks = await prisma.maintenanceTask.findMany({
        include: {
          location: {
            include: {
              area: true,
            },
          },

          assignments: {
            include: {
              worker: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
            orderBy: {
              assignedAt: "asc",
            },
          },
        },

        orderBy: {
          createdAt: "desc",
        },
      });
      res.status(200).json(tasks);
    } catch (err) {
      next(err);
    }
  },
);

maintenanceRouter.get(
  "/workers",
  authenticate,
  requireRoles("MAINTENANCE_MANAGER"),
  async (_req, res, next) => {
    try {
      const workers = await prisma.user.findMany({
        where: {
          role: "MAINTENANCE_WORKER",
          isActive: true,
        },
        select: {
          id: true,
          lastName: true,
          firstName: true,
        },
        orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
      });
      res.status(200).json(workers);
    } catch (err) {
      next(err);
    }
  },
);

maintenanceRouter.get(
  "/tasks/my",
  authenticate,
  requireRoles("MAINTENANCE_WORKER"),
  async (req, res, next) => {
    try {
      const workerId = req.session.userId;

      if (!workerId) {
        res.status(401).json({
          msg: "Bejelentkezés szükséges.",
        });
        return;
      }

      const tasks = await prisma.maintenanceTask.findMany({
        where: {
          assignments: {
            some: {
              maintenanceWorkerId: workerId,
            },
          },
        },
        include: {
          location: {
            include: {
              area: true,
            },
          },
          assignments: {
            include: {
              worker: {
                select: {
                  id: true,
                  lastName: true,
                  firstName: true,
                },
              },
            },
            orderBy: {
              assignedAt: "asc",
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      res.status(200).json(tasks);
    } catch (err) {
      next(err);
    }
  },
);

maintenanceRouter.get(
  "/locations",
  authenticate,
  requireRoles("MAINTENANCE_MANAGER"),
  async (_req, res, next) => {
    try {
      const locations = await prisma.location.findMany({
        where: {
          isActive: true,
          area: {
            isActive: true,
          },
        },
        include: { area: true },
        orderBy: [{ area: { name: "asc" } }, { name: "asc" }],
      });
      res.status(200).json(locations);
    } catch (err) {
      next(err);
    }
  },
);

maintenanceRouter.post(
  "/tasks",
  authenticate,
  requireRoles("MAINTENANCE_MANAGER"),

  async (req, res, next) => {
    try {
      const title = normalizeRequiredString(req.body.title);
      const description = normalizeRequiredString(req.body.description);
      const locationId = normalizeNullableInteger(req.body.locationId);
      const primaryWorkerId = normalizeNullableInteger(
        req.body.primaryWorkerId,
      );

      const managerNote = normalizeOptionalString(req.body.managerNote);
      const priority = normalizePriority(req.body.priority);
      const dueAt = normalizeOptionalDate(req.body.dueAt);
      const secondaryWorkerIds = normalizeIntegerArray(
        req.body.secondaryWorkerIds,
      );

      const requiresApproval =
        typeof req.body.requiresApproval === "boolean"
          ? req.body.requiresApproval
          : true;

      if (title === null) {
        res.status(400).json({
          msg: "A feladat címének megadása kötelező.",
        });
        return;
      }

      if (description === null) {
        res.status(400).json({
          msg: "A feladat leírásának megadása kötelező.",
        });
        return;
      }

      if (locationId === undefined || locationId === null || locationId < 1) {
        res.status(400).json({
          msg: "Érvénytelen helyiség.",
        });
        return;
      }

      if (
        primaryWorkerId === undefined ||
        (primaryWorkerId !== null && primaryWorkerId < 1)
      ) {
        res.status(400).json({
          msg: "Érvénytelen felelős karbantartó.",
        });
        return;
      }

      if (priority === undefined) {
        res.status(400).json({
          msg: "A prioritásnak 1 és 7 közötti egész számnak kell lennie.",
        });
        return;
      }

      if (dueAt === undefined) {
        res.status(400).json({
          msg: "Érvénytelen határidő.",
        });
        return;
      }

      if (secondaryWorkerIds.length > 0 && primaryWorkerId === null) {
        res.status(400).json({
          msg: "Előbb válassz felelős karbantartót.",
        });
        return;
      }
      const filteredSecondaryWorkerIds = secondaryWorkerIds.filter(
        (workerId) => workerId !== primaryWorkerId,
      );

      const selectedLocation = await prisma.location.findFirst({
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

      if (!selectedLocation) {
        res.status(400).json({
          msg: "A kiválasztott helyiség nem található vagy inaktív.",
        });
        return;
      }

      const workerIds: number[] = [
        ...(primaryWorkerId === null ? [] : [primaryWorkerId]),
        ...filteredSecondaryWorkerIds,
      ];

      if (workerIds.length > 0) {
        const validWorkers = await prisma.user.count({
          where: {
            id: {
              in: workerIds,
            },
            role: "MAINTENANCE_WORKER",
            isActive: true,
          },
        });

        if (validWorkers !== workerIds.length) {
          res.status(400).json({
            msg: "Érvénytelen kiválasztott karbantartó.",
          });
          return;
        }
      }

      const now = new Date();

      const assignmentData =
        primaryWorkerId === null
          ? undefined
          : {
              create: [
                {
                  maintenanceWorkerId: primaryWorkerId,
                  role: "PRIMARY" as const,
                  assignedAt: now,
                },
                ...filteredSecondaryWorkerIds.map((workerId) => ({
                  maintenanceWorkerId: workerId,
                  role: "SECONDARY" as const,
                  assignedAt: now,
                })),
              ],
            };

      const createdTask = await prisma.maintenanceTask.create({
        data: {
          title,
          location: {
            connect: {
              id: locationId,
            },
          },
          priority,
          requiresApproval,

          description,
          managerNote,

          dueAt,
          status: primaryWorkerId === null ? "INCOMING" : "ASSIGNED",
          assignedAt: primaryWorkerId === null ? null : now,

          ...(assignmentData === undefined
            ? {}
            : {
                assignments: assignmentData,
              }),
        },
        include: {
          location: {
            include: {
              area: true,
            },
          },
          assignments: {
            include: {
              worker: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
            orderBy: {
              assignedAt: "asc",
            },
          },
        },
      });
      res.status(201).json(createdTask);
    } catch (err) {
      next(err);
    }
  },
);

maintenanceRouter.patch(
  "/tasks/:taskId/assign",
  authenticate,
  requireRoles("MAINTENANCE_MANAGER"),
  async (req, res, next) => {
    try {
      const taskId = normalizeNullableInteger(Number(req.params.taskId));

      const primaryWorkerId = normalizeNullableInteger(
        req.body.primaryWorkerId,
      );

      const secondaryWorkerIds = normalizeIntegerArray(
        req.body.secondaryWorkerIds,
      );

      if (taskId === null || taskId === undefined || taskId < 1) {
        res.status(400).json({
          msg: "Érvénytelen feladatazonosító.",
        });
        return;
      }

      if (
        primaryWorkerId === undefined ||
        primaryWorkerId === null ||
        primaryWorkerId < 1
      ) {
        res.status(400).json({
          msg: "Érvénytelen felelős karbantartó.",
        });
        return;
      }

      const filteredSecondaryWorkerIds = secondaryWorkerIds.filter(
        (workerId) => workerId !== primaryWorkerId,
      );

      const task = await prisma.maintenanceTask.findUnique({
        where: {
          id: taskId,
        },
        select: {
          id: true,
          status: true,
        },
      });

      if (!task) {
        res.status(404).json({
          msg: "A karbantartási feladat nem található.",
        });
        return;
      }

      if (task.status !== "INCOMING") {
        res.status(409).json({
          msg: "Csak beérkezett feladat osztható ki.",
        });
        return;
      }

      const workerIds = [primaryWorkerId, ...filteredSecondaryWorkerIds];

      const validWorkerCount = await prisma.user.count({
        where: {
          id: {
            in: workerIds,
          },
          role: "MAINTENANCE_WORKER",
          isActive: true,
        },
      });

      if (validWorkerCount !== workerIds.length) {
        res.status(400).json({
          msg: "A kiválasztott karbantartó érvénytelen.",
        });
        return;
      }

      const now = new Date();

      await prisma.$transaction([
        prisma.maintenanceTaskAssignment.deleteMany({
          where: {
            maintenanceTaskId: taskId,
          },
        }),

        prisma.maintenanceTaskAssignment.createMany({
          data: [
            {
              maintenanceTaskId: taskId,
              maintenanceWorkerId: primaryWorkerId,
              role: "PRIMARY",
              assignedAt: now,
            },

            ...filteredSecondaryWorkerIds.map((workerId) => ({
              maintenanceTaskId: taskId,
              maintenanceWorkerId: workerId,
              role: "SECONDARY" as const,
              assignedAt: now,
            })),
          ],
        }),

        prisma.maintenanceTask.update({
          where: {
            id: taskId,
          },
          data: {
            status: "ASSIGNED",
            assignedAt: now,
          },
        }),
      ]);
      const updatedTask = await prisma.maintenanceTask.findUnique({
        where: { id: taskId },
        include: {
          location: {
            include: {
              area: true,
            },
          },
          assignments: {
            include: {
              worker: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
            orderBy: {
              assignedAt: "asc",
            },
          },
        },
      });

      if (!updatedTask) {
        res.status(404).json({
          msg: "A frissített feladat nem található.",
        });
        return;
      }

      res.status(200).json(updatedTask);
    } catch (err) {
      next(err);
    }
  },
);

maintenanceRouter.patch(
  "/tasks/:taskId/cancel",
  authenticate,
  requireRoles("MAINTENANCE_MANAGER"),
  async (req, res, next) => {
    try {
      const taskId = normalizeNullableInteger(Number(req.params.taskId));

      if (taskId === undefined || taskId === null || taskId < 1) {
        res.status(400).json({
          msg: "Érvénytelen feladatazonosító.",
        });
        return;
      }

      const task = await prisma.maintenanceTask.findUnique({
        where: {
          id: taskId,
        },
        select: {
          id: true,
          status: true,
        },
      });

      if (!task) {
        res.status(404).json({
          msg: "A karbantartási feladat nem található.",
        });
        return;
      }

      if (
        task.status !== "REWORK" &&
        task.status !== "ASSIGNED" &&
        task.status !== "INCOMING"
      ) {
        res.status(409).json({
          msg: "Ez a feladat nem szíktható meg.",
        });
        return;
      }

      const cancelResult = await prisma.maintenanceTask.updateMany({
        where: {
          id: taskId,
          status: task.status,
        },
        data: {
          status: "CANCELLED",
        },
      });

      if (cancelResult.count === 0) {
        res.status(409).json({
          msg: "A feladat állapota megváltozott.",
        });
      }

      const cancelledTask = await prisma.maintenanceTask.findUnique({
        where: {
          id: taskId,
        },
        include: {
          location: {
            include: {
              area: true,
            },
          },
          assignments: {
            include: {
              worker: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
            orderBy: {
              assignedAt: "asc",
            },
          },
        },
      });

      if (!cancelledTask) {
        res.status(404).json({
          msg: "A feladat nem található.",
        });
      }
      res.status(200).json(cancelledTask);
    } catch (err) {
      next(err);
    }
  },
);

maintenanceRouter.patch(
  "/tasks/:taskId/complete",
  authenticate,
  requireRoles("MAINTENANCE_WORKER"),
  async (req, res, next) => {
    try {
      const workerId = req.session.userId;

      if (!workerId) {
        res.status(401).json({
          msg: "Bejelentkezés szükséges.",
        });
        return;
      }

      const taskId = normalizeNullableInteger(Number(req.params.taskId));
      const workNote = normalizeOptionalString(req.body.workNote);

      if (taskId === undefined || taskId === null || taskId < 1) {
        res.status(400).json({
          msg: "Érvénytelen feladatazonosító.",
        });
        return;
      }

      /* Csak az elsődleges dolgozó jelenthet elvégzettre egy feladatot */

      const task = await prisma.maintenanceTask.findFirst({
        where: {
          id: taskId,
          assignments: {
            some: {
              maintenanceWorkerId: workerId,
              role: "PRIMARY",
            },
          },
        },
        select: {
          id: true,
          status: true,
          workNote: true,
        },
      });

      if (!task) {
        res.status(403).json({
          msg: "Csak a felelős karbantartó jelentheti készre a feladatot.",
        });
        return;
      }

      if (task.status !== "REWORK" && task.status !== "ASSIGNED") {
        res.status(409).json({
          msg: "Csak javítandó vagy kiosztott feladat fejezhető be.",
        });
        return;
      }

      if (
        task.status === "REWORK" &&
        (workNote === null || workNote.length < 5)
      ) {
        res.status(400).json({
          msg: "Javítandó feladatnál kötelező megadni az elvégzett javítást.",
        });
        return;
      }

      if (workNote !== null && workNote.length > 255) {
        res.status(400).json({
          msg: "Az elvégzett javítás leírása maximum 255 karakter lehet.",
        });
        return;
      }

      const appendedWorkerNote =
        workNote === null
          ? task.workNote
          : task.workNote
            ? `${task.workNote}\n\n${workNote}`
            : workNote;

      const updateResult = await prisma.maintenanceTask.updateMany({
        where: {
          id: taskId,
          status: task.status,
          assignments: {
            some: {
              maintenanceWorkerId: workerId,
              role: "PRIMARY",
            },
          },
        },
        data: {
          status: "COMPLETED",
          workNote: appendedWorkerNote,
          completedAt: new Date(),
          inspectedAt: null,
        },
      });

      if (updateResult.count === 0) {
        res.status(409).json({
          msg: "A feladat állapota megváltozott.",
        });
        return;
      }

      const completedTask = await prisma.maintenanceTask.findUnique({
        where: {
          id: taskId,
        },
        include: {
          location: {
            include: {
              area: true,
            },
          },
          assignments: {
            include: {
              worker: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
            orderBy: {
              assignedAt: "asc",
            },
          },
        },
      });

      if (!completedTask) {
        res.status(404).json({
          msg: "A frissített feladat nem található.",
        });
        return;
      }

      res.status(200).json(completedTask);
    } catch (err) {
      next(err);
    }
  },
);

maintenanceRouter.patch(
  "/tasks/:taskId/approve",
  authenticate,
  requireRoles("MAINTENANCE_MANAGER"),
  async (req, res, next) => {
    try {
      const taskId = normalizeNullableInteger(Number(req.params.taskId));

      if (taskId === undefined || taskId === null || taskId < 1) {
        res.status(400).json({
          msg: "Érvénytelen feladatazonosító.",
        });
        return;
      }

      const task = await prisma.maintenanceTask.findUnique({
        where: {
          id: taskId,
        },
        select: {
          id: true,
          status: true,
          requiresApproval: true,
        },
      });

      if (!task) {
        res.status(404).json({
          msg: "A karbantartási feladat nem található.",
        });
        return;
      }

      if (task.status !== "COMPLETED" || !task.requiresApproval) {
        res.status(409).json({
          msg: "Ez a feladat nem vár jóváhagyásra.",
        });
        return;
      }
      const approvedTask = await prisma.maintenanceTask.update({
        where: {
          id: taskId,
        },
        data: {
          status: "APPROVED",
          inspectedAt: new Date(),
        },
        include: {
          location: {
            include: {
              area: true,
            },
          },
          assignments: {
            include: {
              worker: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
            orderBy: {
              assignedAt: "asc",
            },
          },
        },
      });
      res.status(200).json(approvedTask);
    } catch (err) {
      next(err);
    }
  },
);

maintenanceRouter.patch(
  "/tasks/:taskId/rework",
  authenticate,
  requireRoles("MAINTENANCE_MANAGER"),
  async (req, res, next) => {
    try {
      const taskId = normalizeNullableInteger(Number(req.params.taskId));

      const managerNote = normalizeRequiredString(req.body.managerNote);

      if (taskId === null || taskId === undefined || taskId < 1) {
        res.status(400).json({
          msg: "Érvénytelen feladatazonosító.",
        });
        return;
      }

      if (managerNote === null) {
        res.status(400).json({
          msg: "A vezetői megjegyzés megadása kötelező.",
        });
        return;
      }

      const task = await prisma.maintenanceTask.findUnique({
        where: {
          id: taskId,
        },
        select: {
          id: true,
          status: true,
          requiresApproval: true,
          managerNote: true,
        },
      });

      if (!task) {
        res.status(404).json({
          msg: "A karbantartási feladat nem található.",
        });
        return;
      }
      if (task.status !== "COMPLETED" || !task.requiresApproval) {
        res.status(409).json({
          msg: "Ez a feladat nem küldhető vissza javításra.",
        });
        return;
      }

      const appendedManagerNote = task.managerNote
        ? `${task.managerNote}\n\n${managerNote}`
        : managerNote;

      const reworkTask = await prisma.maintenanceTask.update({
        where: {
          id: taskId,
        },
        data: {
          status: "REWORK",
          managerNote: appendedManagerNote,
          inspectedAt: new Date(),
          completedAt: null,
        },
        include: {
          location: {
            include: {
              area: true,
            },
          },
          assignments: {
            include: {
              worker: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
            orderBy: {
              assignedAt: "asc",
            },
          },
        },
      });

      res.status(200).json(reworkTask);
    } catch (err) {
      next(err);
    }
  },
);

export default maintenanceRouter;
