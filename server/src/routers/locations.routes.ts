import { Router } from "express";

import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const locationsRouter = Router();

locationsRouter.get("/", authenticate, async (_req, res, next) => {
  try {
    const locations = await prisma.location.findMany({
      where: {
        isActive: true,
        area: {
          isActive: true,
        },
      },
      select: {
        id: true,
        name: true,
        areaId: true,
        area: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: [
        {
          area: {
            name: "asc",
          },
        },
        {
          name: "asc",
        },
      ],
    });

    res.status(200).json(locations);
  } catch (error) {
    next(error);
  }
});

export default locationsRouter;
