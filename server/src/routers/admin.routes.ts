import { Router } from "express";
import { prisma } from "../lib/prisma.js";

import { authenticate, requireRoles } from "../middlewares/auth.middleware.js";

import argon2 from "argon2";
import crypto from "node:crypto";
import type { UserRole } from "@prisma/client";

import { sendUserCreatedEmail } from "../services/mail.service.js";

const adminRouter = Router();

adminRouter.get(
  "/users",
  authenticate,
  requireRoles("ADMIN"),
  async (_req, res, next) => {
    try {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          username: true,
          lastName: true,
          firstName: true,
          email: true,
          role: true,
          isActive: true,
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
      res.status(200).json(users);
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.patch(
  "/users/:userId/status",
  authenticate,
  requireRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const userId = Number(req.params.userId);

      if (!Number.isInteger(userId) || userId < 1) {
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

      const requestedIsActive = req.body.isActive;

      const targetUser = await prisma.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          id: true,
          username: true,
          lastName: true,
          firstName: true,
          email: true,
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

      if (targetUser.isActive === requestedIsActive) {
        res.status(200).json(targetUser);
        return;
      }

      /* Admin önkizárás megakadályozása */
      if (!requestedIsActive) {
        if (targetUser.id === req.session.userId) {
          res.status(409).json({
            msg: "A saját felhasználó nem deaktiválható.",
          });
          return;
        }

        if (targetUser.role === "ADMIN" && targetUser.isActive) {
          const countActiveAdmin = await prisma.user.count({
            where: {
              role: "ADMIN",
              isActive: true,
            },
          });

          if (countActiveAdmin <= 1) {
            res.status(409).json({
              msg: "Az utolsó aktív admin nem deaktiválható.",
            });
            return;
          }
        }
      }

      const updateUser = await prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          isActive: requestedIsActive,
        },
        select: {
          id: true,
          username: true,
          lastName: true,
          firstName: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

      if (!requestedIsActive) {
        await prisma.$executeRaw`
            DELETE FROM user_sessions 
            WHERE (sess::jsonb->>'userId')::int =${userId}`;
      }
      res.status(200).json(updateUser);
    } catch (err) {
      next(err);
    }
  },
);

const allowedUserRoles: UserRole[] = [
  "ADMIN",
  "CLEANING_MANAGER",
  "CLEANING_COORDINATOR",
  "CLEANER",
  "MAINTENANCE_MANAGER",
  "MAINTENANCE_WORKER",
  "DRIVER_MANAGER",
  "DRIVER",
];

adminRouter.post(
  "/users",
  authenticate,
  requireRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const username =
        typeof req.body?.username === "string" ? req.body.username.trim() : "";

      const lastName =
        typeof req.body?.lastName === "string" ? req.body.lastName.trim() : "";

      const firstName =
        typeof req.body?.firstName === "string"
          ? req.body.firstName.trim()
          : "";

      const email =
        typeof req.body?.email === "string"
          ? req.body.email.trim().toLowerCase()
          : "";

      const role = typeof req.body?.role === "string" ? req.body.role : "";

      if (username.length < 3 || username.length > 32) {
        res.status(400).json({
          msg: "A felhasználónévnek 3 és 32 karakter közöttinek kell lennie.",
        });
        return;
      }

      if (!lastName || lastName.length > 100) {
        res.status(400).json({
          msg: "Érvénytelen vezetéknév.",
        });
        return;
      }

      if (!firstName || firstName.length > 100) {
        res.status(400).json({
          msg: "Érvénytelen keresztnév.",
        });
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({
          msg: "Érvénytelen e-mail-cím.",
        });
        return;
      }

      if (!allowedUserRoles.includes(role as UserRole)) {
        res.status(400).json({
          msg: "Érvénytelen szerepkör.",
        });
        return;
      }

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

      const initPassword = crypto.randomBytes(32).toString("hex");

      const passwordHash = await argon2.hash(initPassword, {
        type: argon2.argon2id,
      });

      const createdUser = await prisma.user.create({
        data: {
          username,
          lastName,
          firstName,
          email,
          role: role as UserRole,
          passwordHash,
          isActive: true,
        },
        select: {
          id: true,
          username: true,
          lastName: true,
          firstName: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

      try {
        await sendUserCreatedEmail({
          to: createdUser.email,
          firstName: createdUser.firstName,
          username: createdUser.username,
        });
      } catch (mailErr) {
        console.error(
          "Az új felhasználói értesítő e-mail elküldése sikertelen:",
          mailErr,
        );

        try {
          await prisma.user.delete({
            where: {
              id: createdUser.id,
            },
          });
        } catch (cleanupErr) {
          console.log(
            "A sikertelenül létrehozott, felhasználó törlése nem sikerült: ",
            cleanupErr,
          );
        }
        res.status(503).json({
          msg: "A felhasználó létrehozása sikertelen, mivel nem sikerült elküldeni az értesítő emailt.",
        });
        return;
      }
      res.status(201).json(createdUser);
    } catch (err) {
      next(err);
    }
  },
);

export default adminRouter;
