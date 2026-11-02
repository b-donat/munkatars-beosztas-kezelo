import { Router } from "express";
import { prisma } from "../lib/prisma.js";

const maintenanceRouter = Router();

maintenanceRouter.get("/tasks", async (_req, res, next) => {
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
});

maintenanceRouter.get("/workers", async (_req, res, next) => {
  try {
    const workers = await prisma.user.findMany({
      where: {
        role: "MAINTENANCE_WORKER",
        isActive: true,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    });
    res.status(200).json(workers);
  } catch (err) {
    next(err);
  }
});

maintenanceRouter.get("/locations", async (_req, res, next) => {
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
});

maintenanceRouter.post("/tasks", async (req, res, next) => {
  try {
    const {
      title,
      locationId,
      primaryWorkerId,
      secondaryWorkerIds,
      priority,
      requiresApproval,
      description,
      managerNote,
      dueAt,
    } = req.body;

    const normalizedTitle = typeof title === "string" ? title.trim() : "";

    const normalizedDescription =
      typeof description === "string" ? description.trim() : "";

    if (normalizedTitle === "") {
      res.status(400).json({
        msg: "A feladat címének megadása kötelező.",
      });
      return;
    }

    if (normalizedDescription === "") {
      res.status(400).json({
        msg: "A feladat leírása kötelező.",
      });
      return;
    }

    if (!Number.isInteger(locationId)) {
      res.status(400).json({
        msg: "Hibás helyiség",
      });
      return;
    }
    if (
      primaryWorkerId !== null &&
      primaryWorkerId !== undefined &&
      !Number.isInteger(primaryWorkerId)
    ) {
      res.status(400).json({
        msg: "Érvénytelen felelős karbantartó",
      });
      return;
    }
    const normalizedPrimaryWorkerId: number | null =
      primaryWorkerId === undefined ? null : primaryWorkerId;

    const normalizedPriority: number | null =
      priority === null || priority === undefined ? null : priority;

    if (
      normalizedPriority !== null &&
      (!Number.isInteger(normalizedPriority) ||
        normalizedPriority > 7 ||
        normalizedPriority < 1)
    ) {
      res.status(400).json({
        msg: "A prioritásnak csak 1 és 7 között kell lennie",
      });
      return;
    }

    const secondaryWorkersUniqueIds: number[] = Array.isArray(
      secondaryWorkerIds,
    )
      ? [
          ...new Set(
            secondaryWorkerIds.filter((workerId: unknown): workerId is number =>
              Number.isInteger(workerId),
            ),
          ),
        ]
      : [];

    if (
      secondaryWorkersUniqueIds.length > 0 &&
      normalizedPrimaryWorkerId === null
    ) {
      res.status(400).json({
        msg: "Előbbválassz felelős karbantartót",
      });
      return;
    }
    const filteredSecondaryWorkerIds = secondaryWorkersUniqueIds.filter(
      (workerId) => workerId !== normalizedPrimaryWorkerId,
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
        msg: "Nem található a kiválasztott helyiség",
      });
      return;
    }

    const workerIds: number[] = [
      ...(normalizedPrimaryWorkerId === null
        ? []
        : [normalizedPrimaryWorkerId]),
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
          msg: "Érvénytelen kiválasztott karbantartó",
        });
        return;
      }
    }

    const now = new Date();

    const assignmentData =
      normalizedPrimaryWorkerId === null
        ? undefined
        : {
            create: [
              {
                maintenanceWorkerId: normalizedPrimaryWorkerId,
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

    const hasPrimaryWorker = normalizedPrimaryWorkerId !== null;

    const createdTask = await prisma.maintenanceTask.create({
      data: {
        title: normalizedTitle,
        location: {
          connect: {
            id: locationId,
          },
        },
        priority: normalizedPriority,
        requiresApproval:
          typeof requiresApproval === "boolean" ? requiresApproval : true,

        description: normalizedDescription,
        managerNote:
          typeof managerNote === "string" && managerNote.trim() !== ""
            ? managerNote.trim()
            : null,

        dueAt: dueAt ? new Date(dueAt) : null,
        status: hasPrimaryWorker ? "ASSIGNED" : "INCOMING",
        assignedAt: hasPrimaryWorker ? now : null,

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
});

export default maintenanceRouter;
