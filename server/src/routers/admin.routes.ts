import { Router } from "express";
import argon2 from "argon2";
import crypto from "node:crypto";

import { prisma } from "../lib/prisma.js";

import { authenticate, requireRoles } from "../middlewares/auth.middleware.js";

import { sendUserCreatedEmail } from "../services/mail.service.js";

import { validateAreaName } from "../utils/admin-area.validation.js";

import { validateLocationDetails } from "../utils/admin-location.validation.js";

import {
  validateUserDetails,
  validateUsername,
} from "../utils/admin-user.validation.js";

const adminRouter = Router();

const adminUserSelect = {
  id: true,
  username: true,
  lastName: true,
  firstName: true,
  email: true,
  role: true,
  isActive: true,
} as const;

const adminAreaSelect = {
  id: true,
  name: true,
  isActive: true,
} as const;

const adminLocationSelect = {
  id: true,
  name: true,
  isActive: true,
  areaId: true,
  area: {
    select: adminAreaSelect,
  },
} as const;

function parsePositiveId(value: unknown): number | null {
  const id = Number(value);

  if (!Number.isInteger(id) || id < 1) {
    return null;
  }

  return id;
}

adminRouter.get(
  "/users",
  authenticate,
  requireRoles("ADMIN"),
  async (_req, res, next) => {
    try {
      const users = await prisma.user.findMany({
        select: adminUserSelect,
        orderBy: [
          {
            lastName: "asc",
          },
          {
            firstName: "asc",
          },
        ],
      });

      res.status(200).json(users);
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.post(
  "/users",
  authenticate,
  requireRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const usernameValidation = validateUsername(req.body?.username);

      if (!usernameValidation.valid) {
        res.status(400).json({
          msg: usernameValidation.message,
        });
        return;
      }

      const detailsValidation = validateUserDetails({
        lastName: req.body?.lastName,
        firstName: req.body?.firstName,
        email: req.body?.email,
        role: req.body?.role,
      });

      if (!detailsValidation.valid) {
        res.status(400).json({
          msg: detailsValidation.message,
        });
        return;
      }

      const { username } = usernameValidation;

      const { lastName, firstName, email, role } = detailsValidation.values;

      const existingUser = await prisma.user.findFirst({
        where: {
          username: {
            equals: username,
            mode: "insensitive",
          },
        },
        select: {
          id: true,
        },
      });

      if (existingUser) {
        res.status(409).json({
          msg: "A felhasználónév használatban van.",
        });
        return;
      }

      const initialPassword = crypto.randomBytes(32).toString("hex");

      const passwordHash = await argon2.hash(initialPassword, {
        type: argon2.argon2id,
      });

      const createdUser = await prisma.user.create({
        data: {
          username,
          lastName,
          firstName,
          email,
          role,
          passwordHash,
          isActive: true,
        },
        select: adminUserSelect,
      });

      try {
        await sendUserCreatedEmail({
          to: createdUser.email,
          firstName: createdUser.firstName,
          username: createdUser.username,
        });
      } catch (mailError) {
        console.error(
          "Az új felhasználói értesítő e-mail elküldése sikertelen:",
          mailError,
        );

        try {
          await prisma.user.delete({
            where: {
              id: createdUser.id,
            },
          });
        } catch (cleanupError) {
          console.error(
            "A sikertelenül létrehozott felhasználó törlése sem sikerült:",
            cleanupError,
          );
        }

        res.status(503).json({
          msg: "A felhasználó létrehozása sikertelen, mert az értesítő e-mailt nem sikerült elküldeni.",
        });
        return;
      }

      res.status(201).json(createdUser);
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.patch(
  "/users/:userId/status",
  authenticate,
  requireRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const userId = parsePositiveId(req.params.userId);

      if (userId === null) {
        res.status(400).json({
          msg: "Érvénytelen felhasználó-azonosító.",
        });
        return;
      }

      if (typeof req.body?.isActive !== "boolean") {
        res.status(400).json({
          msg: "Az állapot értéke érvénytelen.",
        });
        return;
      }

      const requestedIsActive = req.body.isActive as boolean;

      const targetUser = await prisma.user.findUnique({
        where: {
          id: userId,
        },
        select: adminUserSelect,
      });

      if (!targetUser) {
        res.status(404).json({
          msg: "A felhasználó nem található.",
        });
        return;
      }

      if (targetUser.isActive === requestedIsActive) {
        res.status(200).json(targetUser);
        return;
      }

      if (!requestedIsActive) {
        if (targetUser.id === req.session.userId) {
          res.status(409).json({
            msg: "A saját felhasználó nem deaktiválható.",
          });
          return;
        }

        if (targetUser.role === "ADMIN" && targetUser.isActive) {
          const activeAdminCount = await prisma.user.count({
            where: {
              role: "ADMIN",
              isActive: true,
            },
          });

          if (activeAdminCount <= 1) {
            res.status(409).json({
              msg: "Az utolsó aktív admin nem deaktiválható.",
            });
            return;
          }
        }
      }

      const updatedUser = await prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          isActive: requestedIsActive,
        },
        select: adminUserSelect,
      });

      if (!requestedIsActive) {
        await prisma.$executeRaw`
          DELETE FROM user_sessions
          WHERE (sess::jsonb ->> 'userId')::int = ${userId}
        `;
      }

      res.status(200).json(updatedUser);
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.patch(
  "/users/:userId",
  authenticate,
  requireRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const userId = parsePositiveId(req.params.userId);

      if (userId === null) {
        res.status(400).json({
          msg: "Érvénytelen felhasználó-azonosító.",
        });
        return;
      }

      const detailsValidation = validateUserDetails({
        lastName: req.body?.lastName,
        firstName: req.body?.firstName,
        email: req.body?.email,
        role: req.body?.role,
      });

      if (!detailsValidation.valid) {
        res.status(400).json({
          msg: detailsValidation.message,
        });
        return;
      }

      const { lastName, firstName, email, role } = detailsValidation.values;

      const targetUser = await prisma.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          id: true,
          role: true,
          isActive: true,
        },
      });

      if (!targetUser) {
        res.status(404).json({
          msg: "A felhasználó nem található.",
        });
        return;
      }

      const roleChanged = targetUser.role !== role;

      if (
        roleChanged &&
        targetUser.role === "ADMIN" &&
        targetUser.id === req.session.userId
      ) {
        res.status(409).json({
          msg: "A saját adminisztrátori szerepköröd nem módosítható.",
        });
        return;
      }

      if (roleChanged && targetUser.role === "ADMIN" && targetUser.isActive) {
        const activeAdminCount = await prisma.user.count({
          where: {
            role: "ADMIN",
            isActive: true,
          },
        });

        if (activeAdminCount <= 1) {
          res.status(409).json({
            msg: "Az utolsó aktív adminisztrátor szerepköre nem módosítható.",
          });
          return;
        }
      }

      const updatedUser = await prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          lastName,
          firstName,
          email,
          role,
        },
        select: adminUserSelect,
      });

      if (roleChanged) {
        await prisma.$executeRaw`
          DELETE FROM user_sessions
          WHERE (sess::jsonb ->> 'userId')::int = ${userId}
        `;
      }

      res.status(200).json(updatedUser);
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.get(
  "/areas",
  authenticate,
  requireRoles("ADMIN"),
  async (_req, res, next) => {
    try {
      const areas = await prisma.area.findMany({
        select: adminAreaSelect,
        orderBy: {
          name: "asc",
        },
      });

      res.status(200).json(areas);
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.post(
  "/areas",
  authenticate,
  requireRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const validation = validateAreaName(req.body?.name);

      if (!validation.valid) {
        res.status(400).json({
          msg: validation.message,
        });
        return;
      }

      const { name } = validation;

      const existingArea = await prisma.area.findFirst({
        where: {
          name: {
            equals: name,
            mode: "insensitive",
          },
        },
        select: {
          id: true,
        },
      });

      if (existingArea) {
        res.status(409).json({
          msg: "Ilyen nevű terület már szerepel a rendszerben.",
        });
        return;
      }

      const createdArea = await prisma.area.create({
        data: {
          name,
        },
        select: adminAreaSelect,
      });

      res.status(201).json(createdArea);
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.patch(
  "/areas/:areaId/status",
  authenticate,
  requireRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const areaId = parsePositiveId(req.params.areaId);

      if (areaId === null) {
        res.status(400).json({
          msg: "Érvénytelen területazonosító.",
        });
        return;
      }

      if (typeof req.body?.isActive !== "boolean") {
        res.status(400).json({
          msg: "Érvénytelen állapot.",
        });
        return;
      }

      const requestedIsActive = req.body.isActive as boolean;

      const targetArea = await prisma.area.findUnique({
        where: {
          id: areaId,
        },
        select: adminAreaSelect,
      });

      if (!targetArea) {
        res.status(404).json({
          msg: "A terület nem található.",
        });
        return;
      }

      if (targetArea.isActive === requestedIsActive) {
        res.status(200).json(targetArea);
        return;
      }

      const updatedArea = await prisma.$transaction(async (transaction) => {
        const area = await transaction.area.update({
          where: {
            id: areaId,
          },
          data: {
            isActive: requestedIsActive,
          },
          select: adminAreaSelect,
        });

        if (!requestedIsActive) {
          await transaction.location.updateMany({
            where: {
              areaId,
              isActive: true,
            },
            data: {
              isActive: false,
            },
          });
        }

        return area;
      });

      res.status(200).json(updatedArea);
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.patch(
  "/areas/:areaId",
  authenticate,
  requireRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const areaId = parsePositiveId(req.params.areaId);

      if (areaId === null) {
        res.status(400).json({
          msg: "Érvénytelen területazonosító.",
        });
        return;
      }

      const validation = validateAreaName(req.body?.name);

      if (!validation.valid) {
        res.status(400).json({
          msg: validation.message,
        });
        return;
      }

      const { name } = validation;

      const targetArea = await prisma.area.findUnique({
        where: {
          id: areaId,
        },
        select: {
          id: true,
        },
      });

      if (!targetArea) {
        res.status(404).json({
          msg: "A terület nem található.",
        });
        return;
      }

      const duplicateArea = await prisma.area.findFirst({
        where: {
          id: {
            not: areaId,
          },
          name: {
            equals: name,
            mode: "insensitive",
          },
        },
        select: {
          id: true,
        },
      });

      if (duplicateArea) {
        res.status(409).json({
          msg: "Ilyen nevű terület már létezik.",
        });
        return;
      }

      const updatedArea = await prisma.area.update({
        where: {
          id: areaId,
        },
        data: {
          name,
        },
        select: adminAreaSelect,
      });

      res.status(200).json(updatedArea);
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.get(
  "/locations",
  authenticate,
  requireRoles("ADMIN"),
  async (_req, res, next) => {
    try {
      const locations = await prisma.location.findMany({
        select: adminLocationSelect,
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
  },
);

adminRouter.post(
  "/locations",
  authenticate,
  requireRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const validation = validateLocationDetails({
        name: req.body?.name,
        areaId: req.body?.areaId,
      });

      if (!validation.valid) {
        res.status(400).json({
          msg: validation.message,
        });
        return;
      }

      const { name, areaId } = validation.values;

      const area = await prisma.area.findUnique({
        where: {
          id: areaId,
        },
        select: {
          id: true,
          isActive: true,
        },
      });

      if (!area) {
        res.status(404).json({
          msg: "A terület nem található.",
        });
        return;
      }

      if (!area.isActive) {
        res.status(409).json({
          msg: "Inaktív területhez nem hozható létre új helyszín.",
        });
        return;
      }

      const duplicateLocation = await prisma.location.findFirst({
        where: {
          areaId,
          name: {
            equals: name,
            mode: "insensitive",
          },
        },
        select: {
          id: true,
        },
      });

      if (duplicateLocation) {
        res.status(409).json({
          msg: "Ezen a területen már létezik ilyen nevű helyszín.",
        });
        return;
      }

      const createdLocation = await prisma.location.create({
        data: {
          name,
          areaId,
        },
        select: adminLocationSelect,
      });

      res.status(201).json(createdLocation);
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.patch(
  "/locations/:locationId/status",
  authenticate,
  requireRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const locationId = parsePositiveId(req.params.locationId);

      if (locationId === null) {
        res.status(400).json({
          msg: "Érvénytelen helyszínazonosító.",
        });
        return;
      }

      if (typeof req.body?.isActive !== "boolean") {
        res.status(400).json({
          msg: "Az állapot értéke érvénytelen.",
        });
        return;
      }

      const requestedIsActive = req.body.isActive as boolean;

      const targetLocation = await prisma.location.findUnique({
        where: {
          id: locationId,
        },
        select: adminLocationSelect,
      });

      if (!targetLocation) {
        res.status(404).json({
          msg: "A helyszín nem található.",
        });
        return;
      }

      if (requestedIsActive && !targetLocation.area.isActive) {
        res.status(409).json({
          msg: "Inaktív területhez tartozó helyszín nem aktiválható.",
        });
        return;
      }

      if (targetLocation.isActive === requestedIsActive) {
        res.status(200).json(targetLocation);
        return;
      }

      const updatedLocation = await prisma.location.update({
        where: {
          id: locationId,
        },
        data: {
          isActive: requestedIsActive,
        },
        select: adminLocationSelect,
      });

      res.status(200).json(updatedLocation);
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.patch(
  "/locations/:locationId",
  authenticate,
  requireRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const locationId = parsePositiveId(req.params.locationId);

      if (locationId === null) {
        res.status(400).json({
          msg: "Érvénytelen helyszínazonosító.",
        });
        return;
      }

      const validation = validateLocationDetails({
        name: req.body?.name,
        areaId: req.body?.areaId,
      });

      if (!validation.valid) {
        res.status(400).json({
          msg: validation.message,
        });
        return;
      }

      const { name, areaId } = validation.values;

      const targetLocation = await prisma.location.findUnique({
        where: {
          id: locationId,
        },
        select: {
          id: true,
          areaId: true,
        },
      });

      if (!targetLocation) {
        res.status(404).json({
          msg: "A helyszín nem található.",
        });
        return;
      }

      const targetArea = await prisma.area.findUnique({
        where: {
          id: areaId,
        },
        select: {
          id: true,
          isActive: true,
        },
      });

      if (!targetArea) {
        res.status(404).json({
          msg: "A terület nem található.",
        });
        return;
      }

      const areaChanged = targetLocation.areaId !== areaId;

      if (areaChanged && !targetArea.isActive) {
        res.status(409).json({
          msg: "A helyszín nem helyezhető át inaktív területre.",
        });
        return;
      }

      const duplicateLocation = await prisma.location.findFirst({
        where: {
          id: {
            not: locationId,
          },
          areaId,
          name: {
            equals: name,
            mode: "insensitive",
          },
        },
        select: {
          id: true,
        },
      });

      if (duplicateLocation) {
        res.status(409).json({
          msg: "Ezen a területen már létezik ilyen nevű helyszín.",
        });
        return;
      }

      const updatedLocation = await prisma.location.update({
        where: {
          id: locationId,
        },
        data: {
          name,
          areaId,
        },
        select: adminLocationSelect,
      });

      res.status(200).json(updatedLocation);
    } catch (error) {
      next(error);
    }
  },
);

export default adminRouter;
