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

export default maintenanceRouter;
