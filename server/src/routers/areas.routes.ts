import { Router } from "express";

import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const areasRouter = Router();

areasRouter.get("/", authenticate, async (_req, res, next) => {
  try {
    const areas = await prisma.area.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json(areas);
  } catch (err) {
    next(err);
  }
});

export default areasRouter;
