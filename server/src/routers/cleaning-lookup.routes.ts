import { Router } from "express";

import { prisma } from "../lib/prisma.js";
import { authenticate, requireRoles } from "../middlewares/auth.middleware.js";
import { formatCleaningLocationName } from "../utils/cleaning.utils.js";

const cleaningLookupRouter = Router();

cleaningLookupRouter.get(
  "/cleaners",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (_req, res, next) => {
    try {
      const cleaners = await prisma.user.findMany({
        where: {
          role: "CLEANER",
          isActive: true,
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
        orderBy: [
          {
            lastName: "asc",
          },
          {
            firstName: "asc",
          },
        ],
      });

      res.status(200).json(cleaners);
    } catch (error) {
      next(error);
    }
  },
);

cleaningLookupRouter.get(
  "/locations",
  authenticate,
  requireRoles("CLEANING_MANAGER", "CLEANING_COORDINATOR"),
  async (_req, res, next) => {
    try {
      const areas = await prisma.area.findMany({
        where: {
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          locations: {
            where: {
              isActive: true,
            },
            select: {
              id: true,
              name: true,
              roomNumber: true,
            },
            orderBy: [
              {
                roomNumber: "asc",
              },
              {
                name: "asc",
              },
            ],
          },
        },
        orderBy: {
          name: "asc",
        },
      });

      res.status(200).json(
        areas
          .map((area) => ({
            id: area.id,
            name: area.name,
            locations: area.locations.map((location) => ({
              id: location.id,
              name: formatCleaningLocationName(location),
            })),
          }))
          .filter((area) => area.locations.length > 0),
      );
    } catch (error) {
      next(error);
    }
  },
);

export default cleaningLookupRouter;
